import { useState } from "react";
import type { AnalysisResult, DemoScenarioId } from "@kodiai/shared";
import { AskPane, type AskMessage } from "../AskPane";
import { CodeInputPane } from "../CodeInputPane";
import { FixedCodePane } from "../FixedCodePane";
import { SummaryPane } from "../SummaryPane";
import styles from "./ReviewWorkspace.module.css";

const TABS = [
  { id: "code", label: "Ваш код" },
  { id: "fixed", label: "Улучшенный" },
  { id: "summary", label: "Сводка" },
  { id: "ask", label: "Вопросы" },
] as const;

type TabId = (typeof TABS)[number]["id"];

export type ReviewWorkspaceProps = {
  code: string;
  language: string;
  analysis: AnalysisResult | null;
  fixedCode: string | null;
  messages: AskMessage[];
  analyzing?: boolean;
  sending?: boolean;
  error?: string;
  askChips?: readonly string[];
  onCodeChange: (code: string) => void;
  onLanguageChange: (language: string) => void;
  onAnalyze: () => void;
  onSend: (content: string) => void;
  onLoadDemo?: (id: DemoScenarioId) => void;
};

export function ReviewWorkspace({
  code,
  language,
  analysis,
  fixedCode,
  messages,
  analyzing,
  sending,
  error,
  askChips,
  onCodeChange,
  onLanguageChange,
  onAnalyze,
  onSend,
  onLoadDemo,
}: ReviewWorkspaceProps) {
  const [tab, setTab] = useState<TabId>("code");
  const unlocked = Boolean(analysis);

  return (
    <div className={styles.wrap}>
      {error ? (
        <p className={styles.error} role="alert">
          {error}
        </p>
      ) : null}
      <div className={styles.tabs} role="tablist" aria-label="Зоны разбора">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            aria-selected={tab === t.id}
            className={[styles.tab, tab === t.id ? styles.tabActive : ""].filter(Boolean).join(" ")}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>
      <div className={styles.grid}>
        <div className={[styles.cell, tab !== "code" ? styles.cellHidden : ""].filter(Boolean).join(" ")}>
          <CodeInputPane
            code={code}
            language={language}
            loading={analyzing}
            onCodeChange={onCodeChange}
            onLanguageChange={onLanguageChange}
            onAnalyze={onAnalyze}
            onLoadDemo={onLoadDemo}
          />
        </div>
        <div className={[styles.cell, tab !== "fixed" ? styles.cellHidden : ""].filter(Boolean).join(" ")}>
          <FixedCodePane code={fixedCode} loading={analyzing} />
        </div>
        <div className={[styles.cell, tab !== "summary" ? styles.cellHidden : ""].filter(Boolean).join(" ")}>
          <SummaryPane analysis={analysis} loading={analyzing} />
        </div>
        <div className={[styles.cell, tab !== "ask" ? styles.cellHidden : ""].filter(Boolean).join(" ")}>
          <AskPane
            unlocked={unlocked}
            messages={messages}
            sending={sending}
            askChips={askChips}
            onSend={onSend}
          />
        </div>
      </div>
    </div>
  );
}
