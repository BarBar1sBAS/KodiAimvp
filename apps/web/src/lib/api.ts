import type { AnalysisResult, PlanId, PlanLimits } from "@kodiai/shared";

const API_URL = import.meta.env.VITE_API_URL ?? "";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(
      (body as { message?: string; error?: string }).message ??
        (body as { error?: string }).error ??
        res.statusText,
    ) as Error & { status: number; body: unknown };
    err.status = res.status;
    err.body = body;
    throw err;
  }
  return res.json() as Promise<T>;
}

export type SessionUser = { id: string; name: string; email: string };

export async function getSession(): Promise<SessionUser | null> {
  const data = await api<{ user?: SessionUser } | null>("/api/auth/get-session").catch(
    () => null,
  );
  return data && "user" in data && data.user ? data.user : null;
}

export async function signUp(input: { name: string; email: string; password: string }) {
  return api("/api/auth/sign-up/email", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function signIn(input: { email: string; password: string }) {
  return api("/api/auth/sign-in/email", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export async function signOut() {
  return api("/api/auth/sign-out", { method: "POST", body: "{}" });
}

export type BillingMe = {
  planId: PlanId | null;
  plan: PlanLimits | null;
  quota: { used: number; limit: number; remaining: number };
};

export function fetchBillingMe() {
  return api<BillingMe>("/api/billing/me");
}

export function fetchPlans() {
  return api<{ plans: PlanLimits[] }>("/api/billing/plans");
}

export function demoCheckout(planId: PlanId) {
  return api<BillingMe & { ok: boolean }>("/api/billing/demo-checkout", {
    method: "POST",
    body: JSON.stringify({ planId }),
  });
}

export type ChatSummary = {
  id: string;
  title: string;
  hasAnalysis?: boolean;
  createdAt: string | Date;
  updatedAt: string | Date;
};

export type ChatDetail = {
  id: string;
  title: string;
  sourceCode: string | null;
  fixedCode: string | null;
  language: string | null;
  analysis: AnalysisResult | null;
};

export function fetchChats() {
  return api<{ chats: ChatSummary[] }>("/api/chats");
}

export function createChat(title?: string) {
  return api<{ chat: { id: string; title: string } }>("/api/chats", {
    method: "POST",
    body: JSON.stringify(title ? { title } : {}),
  });
}

export function fetchChat(chatId: string) {
  return api<{ chat: ChatDetail }>(`/api/chats/${chatId}`);
}

export function analyzeChat(chatId: string, code: string, language?: string) {
  return api<{ chat: ChatDetail; analysis: AnalysisResult }>(`/api/chats/${chatId}/analyze`, {
    method: "POST",
    body: JSON.stringify({ code, language }),
  });
}

export type Msg = { id: string; role: "user" | "assistant"; content: string };

export function fetchMessages(chatId: string) {
  return api<{ messages: Msg[] }>(`/api/chats/${chatId}/messages`);
}

export async function streamMessage(
  chatId: string,
  content: string,
  onEvent: (ev: { type: string; content?: string; message?: string; messageId?: string }) => void,
) {
  const res = await fetch(`${API_URL}/api/chats/${chatId}/messages`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ content }),
  });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    const err = new Error(
      (body as { message?: string }).message ?? (body as { error?: string }).error ?? "Ошибка",
    ) as Error & { status: number; body: unknown };
    err.status = res.status;
    err.body = body;
    throw err;
  }

  if (!res.body) throw new Error("Нет потока ответа");

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    const parts = buffer.split("\n\n");
    buffer = parts.pop() ?? "";
    for (const part of parts) {
      const line = part.split("\n").find((l) => l.startsWith("data:"));
      if (!line) continue;
      try {
        onEvent(JSON.parse(line.slice(5).trim()));
      } catch {
        /* ignore */
      }
    }
  }
}
