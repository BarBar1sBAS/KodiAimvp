import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import {
  DEMO_SCENARIOS,
  getDemoScenario,
  type AnalysisResult,
  type DemoScenarioId,
  type PlanId,
} from "@kodiai/shared";
import { AppShell, ChatList, ReviewWorkspace } from "@kodiai/ui";
import { authClient } from "../lib/auth-client";
import {
  analyzeChat,
  createChat,
  fetchBillingMe,
  fetchChat,
  fetchChats,
  fetchMessages,
  streamMessage,
  type ChatSummary,
  type Msg,
} from "../lib/api";
import styles from "./AppPage.module.css";

export function AppPage() {
  const navigate = useNavigate();
  const { data: session, isPending } = authClient.useSession();
  const [chats, setChats] = useState<ChatSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [planId, setPlanId] = useState<PlanId | null>(null);
  const [quota, setQuota] = useState<{ used: number; limit: number; remaining: number }>();
  const [code, setCode] = useState(() => DEMO_SCENARIOS.python.code);
  const [language, setLanguage] = useState("python");
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [fixedCode, setFixedCode] = useState<string | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string>();

  const askChips = useMemo(
    () => getDemoScenario(language).chat.map((c) => c.q),
    [language],
  );

  const refreshChats = useCallback(async () => {
    const { chats: list } = await fetchChats();
    setChats(list);
    return list;
  }, []);

  const refreshBilling = useCallback(async () => {
    const me = await fetchBillingMe();
    setPlanId(me.planId);
    setQuota(me.quota);
  }, []);

  useEffect(() => {
    if (isPending) return;
    if (!session?.user) {
      void navigate({ to: "/auth" });
      return;
    }
    void (async () => {
      try {
        const [list] = await Promise.all([refreshChats(), refreshBilling()]);
        if (list[0] && !activeId) {
          setActiveId(list[0].id);
        } else if (!list[0]) {
          const { chat } = await createChat();
          await refreshChats();
          setActiveId(chat.id);
        }
      } catch (e) {
        setError(e instanceof Error ? e.message : "Ошибка загрузки");
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session, isPending]);

  useEffect(() => {
    if (!activeId) {
      setMessages([]);
      setCode(DEMO_SCENARIOS.python.code);
      setLanguage("python");
      setAnalysis(null);
      setFixedCode(null);
      return;
    }
    void (async () => {
      try {
        const [{ chat }, { messages: msgs }] = await Promise.all([
          fetchChat(activeId),
          fetchMessages(activeId),
        ]);
        const lang = chat.language ?? "python";
        setCode(chat.sourceCode ?? DEMO_SCENARIOS.python.code);
        setLanguage(lang);
        setAnalysis(chat.analysis);
        setFixedCode(chat.fixedCode);
        setMessages(msgs);
        setError(undefined);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Ошибка загрузки чата");
      }
    })();
  }, [activeId]);

  async function handleNewChat() {
    const { chat } = await createChat();
    await refreshChats();
    setActiveId(chat.id);
    setMessages([]);
    setCode(DEMO_SCENARIOS.python.code);
    setLanguage("python");
    setAnalysis(null);
    setFixedCode(null);
  }

  function handleLoadDemo(id: DemoScenarioId) {
    const scenario = DEMO_SCENARIOS[id];
    setCode(scenario.code);
    setLanguage(scenario.language);
    setAnalysis(null);
    setFixedCode(null);
    setMessages([]);
    setError(undefined);
  }

  async function ensureChatId(): Promise<string> {
    if (activeId) return activeId;
    const { chat } = await createChat();
    setActiveId(chat.id);
    await refreshChats();
    return chat.id;
  }

  async function handleAnalyze() {
    setError(undefined);
    setAnalyzing(true);
    try {
      const chatId = await ensureChatId();
      const res = await analyzeChat(chatId, code, language);
      setAnalysis(res.analysis);
      setFixedCode(res.analysis.fixedCode);
      await Promise.all([refreshChats(), refreshBilling()]);
    } catch (e) {
      const err = e as Error & { status?: number; body?: { error?: string } };
      if (err.status === 402 || err.body?.error === "quota_exceeded") {
        setError("Лимит сообщений исчерпан. Оформите подписку.");
        void navigate({ to: "/pricing" });
      } else {
        setError(err.message);
      }
    } finally {
      setAnalyzing(false);
    }
  }

  async function handleSend(content: string) {
    setError(undefined);
    const chatId = await ensureChatId();

    const tempUser: Msg = { id: `tmp-${Date.now()}`, role: "user", content };
    setMessages((m) => [...m, tempUser]);
    setSending(true);

    let assistant = "";
    const assistantId = `stream-${Date.now()}`;
    setMessages((m) => [...m, { id: assistantId, role: "assistant", content: "" }]);

    try {
      await streamMessage(chatId, content, (ev) => {
        if (ev.type === "delta" && ev.content) {
          assistant += ev.content;
          setMessages((prev) =>
            prev.map((msg) =>
              msg.id === assistantId ? { ...msg, content: assistant } : msg,
            ),
          );
        }
        if (ev.type === "error") {
          setError(ev.message ?? "Ошибка стрима");
        }
      });
      await Promise.all([refreshChats(), refreshBilling()]);
    } catch (e) {
      const err = e as Error & { status?: number; body?: { error?: string } };
      if (err.status === 402 || err.body?.error === "quota_exceeded") {
        setError("Лимит сообщений исчерпан. Оформите подписку.");
        void navigate({ to: "/pricing" });
      } else {
        setError(err.message);
      }
      setMessages((prev) => prev.filter((m) => m.id !== assistantId));
    } finally {
      setSending(false);
    }
  }

  if (isPending || !session?.user) {
    return <div style={{ padding: 40 }}>Загрузка…</div>;
  }

  return (
    <AppShell
      planId={planId}
      userName={session.user.name}
      onBrandClick={() => void navigate({ to: "/app" })}
      onNewChat={() => void handleNewChat()}
      onPricing={() => void navigate({ to: "/pricing" })}
      onSignOut={() =>
        void authClient.signOut().then(() => navigate({ to: "/auth" }))
      }
      sidebar={
        <ChatList
          chats={chats.map((c) => ({ id: c.id, title: c.title }))}
          activeId={activeId}
          onSelect={setActiveId}
        />
      }
    >
      {quota ? (
        <div className={styles.quota}>
          Сообщений сегодня: {quota.used} / {quota.limit}
        </div>
      ) : null}
      <div className={styles.workspace}>
        <ReviewWorkspace
          code={code}
          language={language}
          analysis={analysis}
          fixedCode={fixedCode}
          messages={messages}
          analyzing={analyzing}
          sending={sending}
          error={error}
          askChips={askChips}
          onCodeChange={setCode}
          onLanguageChange={setLanguage}
          onAnalyze={() => void handleAnalyze()}
          onSend={(c) => void handleSend(c)}
          onLoadDemo={handleLoadDemo}
        />
      </div>
    </AppShell>
  );
}
