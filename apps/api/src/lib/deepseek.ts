import { analysisResultSchema, type AnalysisResult } from "@kodiai/shared";
import { env } from "./env";

const CHAT_SYSTEM_PROMPT = `Ты — Коди.АИ, ИИ-помощник для обучения программированию.
Учи на ошибках, не ругай. Объясняй простым языком — так, чтобы понял школьник.
Когда разбираешь код, отмечай уровни: Критично / Предупреждение / Стиль / Совет.
Не пиши готовые решения целиком, если ученик не просит — направляй вопросами и короткими подсказками.
Отвечай кратко и по делу: ученик не должен писать длинные промпты.`;

const ANALYZE_SYSTEM_PROMPT = `Ты — Коди.АИ. Разбери учебный код и верни ТОЛЬКО валидный JSON без markdown-обёртки.
Формат:
{
  "summary": "2–4 предложения простым языком: что не так и зачем это важно",
  "fixedCode": "исправленный код целиком",
  "findings": [
    { "level": "critical"|"warning"|"style"|"tip", "title": "кратко", "why": "простыми словами почему это важно" }
  ]
}
Правила: учи на ошибках, не ругай; формулировки понятны без опыта в ИТ; 1–8 findings; level только из списка.`;

export type ChatMsg = { role: "user" | "assistant" | "system"; content: string };

async function deepSeekCompletion(
  messages: ChatMsg[],
  maxTokens: number,
  stream: boolean,
): Promise<Response> {
  if (!env.deepseekApiKey) {
    throw new Error("DEEPSEEK_API_KEY не задан");
  }
  const res = await fetch(`${env.deepseekBaseUrl}/chat/completions`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${env.deepseekApiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: env.deepseekModel,
      stream,
      max_tokens: maxTokens,
      messages,
      ...(stream ? {} : { response_format: { type: "json_object" } }),
    }),
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`DeepSeek error ${res.status}: ${text.slice(0, 200)}`);
  }
  return res;
}

export async function streamDeepSeek(
  messages: ChatMsg[],
  maxTokens: number,
  extraSystem?: string,
): Promise<ReadableStream<Uint8Array>> {
  const system = extraSystem
    ? `${CHAT_SYSTEM_PROMPT}\n\n${extraSystem}`
    : CHAT_SYSTEM_PROMPT;
  const res = await deepSeekCompletion(
    [{ role: "system", content: system }, ...messages],
    maxTokens,
    true,
  );
  if (!res.body) throw new Error("DeepSeek: пустой поток");
  return res.body;
}

export function extractDelta(line: string): string | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("data:")) return null;
  const data = trimmed.slice(5).trim();
  if (data === "[DONE]") return null;
  try {
    const json = JSON.parse(data) as {
      choices?: Array<{ delta?: { content?: string } }>;
    };
    return json.choices?.[0]?.delta?.content ?? null;
  } catch {
    return null;
  }
}

/** Pull JSON object from model text (strips ``` fences if present). */
export function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  const fence = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence?.[1]) return fence[1].trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start >= 0 && end > start) return trimmed.slice(start, end + 1);
  return trimmed;
}

export function parseAnalysisResult(raw: string): AnalysisResult {
  const jsonText = extractJsonObject(raw);
  let data: unknown;
  try {
    data = JSON.parse(jsonText);
  } catch {
    throw new Error("Модель вернула невалидный JSON");
  }
  const parsed = analysisResultSchema.safeParse(data);
  if (!parsed.success) {
    throw new Error("Структура разбора неполная");
  }
  return parsed.data;
}

export async function analyzeCodeWithDeepSeek(
  code: string,
  language: string | undefined,
  maxTokens: number,
): Promise<AnalysisResult> {
  const langHint = language ? `Язык: ${language}.\n` : "";
  const res = await deepSeekCompletion(
    [
      { role: "system", content: ANALYZE_SYSTEM_PROMPT },
      {
        role: "user",
        content: `${langHint}Код для разбора:\n\`\`\`\n${code}\n\`\`\``,
      },
    ],
    maxTokens,
    false,
  );
  const body = (await res.json()) as {
    choices?: Array<{ message?: { content?: string } }>;
  };
  const content = body.choices?.[0]?.message?.content;
  if (!content) throw new Error("Пустой ответ разбора");
  return parseAnalysisResult(content);
}

export function buildCodeContext(
  sourceCode: string,
  summaryJson: string | null,
): string {
  let summaryPart = "";
  if (summaryJson) {
    try {
      const s = JSON.parse(summaryJson) as { summary?: string };
      if (s.summary) summaryPart = `\nКраткая сводка: ${s.summary}`;
    } catch {
      /* ignore */
    }
  }
  return `Контекст текущего кода ученика:${summaryPart}\n\`\`\`\n${sourceCode}\n\`\`\``;
}
