import { Hono } from "hono";
import { and, asc, desc, eq } from "drizzle-orm";
import {
  analyzeSchema,
  createChatSchema,
  sendMessageSchema,
  type AnalysisResult,
} from "@kodiai/shared";
import { db } from "../db/client";
import { chat, message } from "../db/schema";
import { isResponse, requireUser } from "../lib/session";
import { assertCanSend, incrementUsage } from "../lib/quota";
import {
  analyzeCodeWithDeepSeek,
  buildCodeContext,
  extractDelta,
  streamDeepSeek,
  type ChatMsg,
} from "../lib/deepseek";
import { demoAnswerStream, resolveDemoAnalysis, resolveDemoChatAnswer, useDemoAi } from "../lib/demo";
import { rateLimit } from "../lib/rate-limit";

export const chatRoutes = new Hono();

function mapChat(r: typeof chat.$inferSelect) {
  let analysis: AnalysisResult | null = null;
  if (r.summaryJson) {
    try {
      analysis = JSON.parse(r.summaryJson) as AnalysisResult;
    } catch {
      analysis = null;
    }
  }
  return {
    id: r.id,
    title: r.title,
    sourceCode: r.sourceCode,
    fixedCode: r.fixedCode,
    language: r.language,
    analysis,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
  };
}

chatRoutes.get("/", async (c) => {
  const user = await requireUser(c);
  if (isResponse(user)) return user;

  const rows = await db
    .select()
    .from(chat)
    .where(eq(chat.userId, user.id))
    .orderBy(desc(chat.updatedAt));

  return c.json({
    chats: rows.map((r) => ({
      id: r.id,
      title: r.title,
      hasAnalysis: Boolean(r.sourceCode && r.summaryJson),
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    })),
  });
});

chatRoutes.post("/", async (c) => {
  const user = await requireUser(c);
  if (isResponse(user)) return user;

  const body = await c.req.json().catch(() => ({}));
  const parsed = createChatSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid body", details: parsed.error.flatten() }, 400);
  }

  const id = crypto.randomUUID();
  const title = parsed.data.title ?? "Новый чат";
  await db.insert(chat).values({ id, userId: user.id, title });

  return c.json({ chat: { id, title } }, 201);
});

chatRoutes.get("/:id", async (c) => {
  const user = await requireUser(c);
  if (isResponse(user)) return user;

  const chatId = c.req.param("id");
  const owned = await db
    .select()
    .from(chat)
    .where(and(eq(chat.id, chatId), eq(chat.userId, user.id)))
    .limit(1);
  if (!owned[0]) return c.json({ error: "Not found" }, 404);

  return c.json({ chat: mapChat(owned[0]) });
});

chatRoutes.post("/:id/analyze", async (c) => {
  const user = await requireUser(c);
  if (isResponse(user)) return user;

  const rl = rateLimit(`chat:${user.id}`, 30, 60_000);
  if (!rl.ok) {
    return c.json({ error: "Too many requests", retryAfterSec: rl.retryAfterSec }, 429);
  }

  const chatId = c.req.param("id");
  const owned = await db
    .select()
    .from(chat)
    .where(and(eq(chat.id, chatId), eq(chat.userId, user.id)))
    .limit(1);
  if (!owned[0]) return c.json({ error: "Not found" }, 404);

  const body = await c.req.json().catch(() => null);
  const parsed = analyzeSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid body", details: parsed.error.flatten() }, 400);
  }

  const can = await assertCanSend(user.id);
  if (!can.ok) {
    return c.json(
      {
        error: "quota_exceeded",
        message: "Дневной лимит сообщений исчерпан. Оформите подписку.",
        quota: can.quota,
      },
      402,
    );
  }

  let result: AnalysisResult;
  let language = parsed.data.language ?? "python";

  if (useDemoAi()) {
    await Bun.sleep(400);
    const demo = resolveDemoAnalysis(parsed.data.code, language);
    result = demo.analysis;
    language = demo.scenario.language;
  } else {
    try {
      result = await analyzeCodeWithDeepSeek(
        parsed.data.code,
        language,
        Math.max(can.quota.maxTokens, 2048),
      );
    } catch (e) {
      const msg = e instanceof Error ? e.message : "AI unavailable";
      return c.json({ error: "ai_error", message: msg }, 503);
    }
  }

  const title =
    owned[0].title === "Новый чат"
      ? `${language}: ${parsed.data.code.trim().slice(0, 40)}`
      : owned[0].title;

  await db
    .update(chat)
    .set({
      sourceCode: parsed.data.code,
      fixedCode: result.fixedCode,
      summaryJson: JSON.stringify(result),
      language,
      title,
      updatedAt: new Date(),
    })
    .where(eq(chat.id, chatId));

  await incrementUsage(user.id);

  const refreshed = await db
    .select()
    .from(chat)
    .where(eq(chat.id, chatId))
    .limit(1);

  return c.json({ chat: mapChat(refreshed[0]!), analysis: result });
});

chatRoutes.get("/:id/messages", async (c) => {
  const user = await requireUser(c);
  if (isResponse(user)) return user;

  const chatId = c.req.param("id");
  const owned = await db
    .select()
    .from(chat)
    .where(and(eq(chat.id, chatId), eq(chat.userId, user.id)))
    .limit(1);
  if (!owned[0]) return c.json({ error: "Not found" }, 404);

  const rows = await db
    .select()
    .from(message)
    .where(eq(message.chatId, chatId))
    .orderBy(asc(message.createdAt));

  return c.json({
    messages: rows.map((m) => ({
      id: m.id,
      role: m.role,
      content: m.content,
      createdAt: m.createdAt,
    })),
  });
});

chatRoutes.post("/:id/messages", async (c) => {
  const user = await requireUser(c);
  if (isResponse(user)) return user;

  const rl = rateLimit(`chat:${user.id}`, 30, 60_000);
  if (!rl.ok) {
    return c.json({ error: "Too many requests", retryAfterSec: rl.retryAfterSec }, 429);
  }

  const chatId = c.req.param("id");
  const owned = await db
    .select()
    .from(chat)
    .where(and(eq(chat.id, chatId), eq(chat.userId, user.id)))
    .limit(1);
  if (!owned[0]) return c.json({ error: "Not found" }, 404);

  if (!owned[0].sourceCode || !owned[0].summaryJson) {
    return c.json(
      {
        error: "analyze_required",
        message: "Сначала вставьте код и нажмите «Разобрать».",
      },
      400,
    );
  }

  const body = await c.req.json().catch(() => null);
  const parsed = sendMessageSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid body", details: parsed.error.flatten() }, 400);
  }

  const can = await assertCanSend(user.id);
  if (!can.ok) {
    return c.json(
      {
        error: "quota_exceeded",
        message: "Дневной лимит сообщений исчерпан. Оформите подписку.",
        quota: can.quota,
      },
      402,
    );
  }

  const userMsgId = crypto.randomUUID();
  await db.insert(message).values({
    id: userMsgId,
    chatId,
    role: "user",
    content: parsed.data.content,
  });

  await db.update(chat).set({ updatedAt: new Date() }).where(eq(chat.id, chatId));

  const assistantId = crypto.randomUUID();

  if (useDemoAi()) {
    const { answer } = resolveDemoChatAnswer(
      owned[0].sourceCode,
      owned[0].language,
      parsed.data.content,
    );
    const demoStream = demoAnswerStream(answer, assistantId);
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    let full = "";

    const stream = new ReadableStream<Uint8Array>({
      async start(controller) {
        const reader = demoStream.getReader();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const text = decoder.decode(value, { stream: true });
            controller.enqueue(encoder.encode(text));
            for (const line of text.split("\n")) {
              if (!line.startsWith("data:")) continue;
              try {
                const ev = JSON.parse(line.slice(5).trim()) as {
                  type?: string;
                  content?: string;
                };
                if (ev.type === "delta" && ev.content) full += ev.content;
                if (ev.type === "done" && ev.content) full = ev.content;
              } catch {
                /* ignore */
              }
            }
          }
          await db.insert(message).values({
            id: assistantId,
            chatId,
            role: "assistant",
            content: full || answer,
          });
          await incrementUsage(user.id);
          controller.close();
        } catch (err) {
          const msg = err instanceof Error ? err.message : "stream error";
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ type: "error", message: msg })}\n\n`),
          );
          controller.close();
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  }

  const history = await db
    .select()
    .from(message)
    .where(eq(message.chatId, chatId))
    .orderBy(asc(message.createdAt))
    .limit(40);

  const apiMessages: ChatMsg[] = history.map((m) => ({
    role: m.role as "user" | "assistant",
    content: m.content,
  }));

  const codeContext = buildCodeContext(owned[0].sourceCode, owned[0].summaryJson);

  let upstream: ReadableStream<Uint8Array>;
  try {
    upstream = await streamDeepSeek(apiMessages, can.quota.maxTokens, codeContext);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "AI unavailable";
    return c.json({ error: "ai_error", message: msg }, 503);
  }

  let full = "";
  const encoder = new TextEncoder();
  const decoder = new TextDecoder();

  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      controller.enqueue(
        encoder.encode(`data: ${JSON.stringify({ type: "start", messageId: assistantId })}\n\n`),
      );
      const reader = upstream.getReader();
      let buffer = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split("\n");
          buffer = lines.pop() ?? "";
          for (const line of lines) {
            const delta = extractDelta(line);
            if (!delta) continue;
            full += delta;
            controller.enqueue(
              encoder.encode(`data: ${JSON.stringify({ type: "delta", content: delta })}\n\n`),
            );
          }
        }
        await db.insert(message).values({
          id: assistantId,
          chatId,
          role: "assistant",
          content: full || "(пустой ответ)",
        });
        await incrementUsage(user.id);
        controller.enqueue(
          encoder.encode(
            `data: ${JSON.stringify({ type: "done", messageId: assistantId, content: full })}\n\n`,
          ),
        );
        controller.close();
      } catch (err) {
        const msg = err instanceof Error ? err.message : "stream error";
        controller.enqueue(
          encoder.encode(`data: ${JSON.stringify({ type: "error", message: msg })}\n\n`),
        );
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
});
