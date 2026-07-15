import {
  DEMO_SCENARIO_LIST,
  type DemoScenarioId,
} from "@kodiai/shared";
import { Button } from "../Button";
import styles from "./CodeInputPane.module.css";

const LANGS = ["python", "javascript", "sql", "cpp", "other"] as const;

export type CodeInputPaneProps = {
  code: string;
  language: string;
  loading?: boolean;
  onCodeChange: (code: string) => void;
  onLanguageChange: (language: string) => void;
  onAnalyze: () => void;
  onLoadDemo?: (id: DemoScenarioId) => void;
};

export function CodeInputPane({
  code,
  language,
  loading,
  onCodeChange,
  onLanguageChange,
  onAnalyze,
  onLoadDemo,
}: CodeInputPaneProps) {
  const canAnalyze = code.trim().length > 0 && !loading;
  return (
    <section className={styles.pane} aria-label="Вставка кода">
      <div className={styles.head}>
        <h2 className={styles.title}>Ваш код</h2>
        <select
          className={styles.lang}
          aria-label="Язык"
          value={language}
          onChange={(e) => onLanguageChange(e.target.value)}
          disabled={loading}
        >
          {LANGS.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>
      {onLoadDemo ? (
        <div className={styles.demos} role="group" aria-label="Демо-сценарии">
          {DEMO_SCENARIO_LIST.map((s) => (
            <button
              key={s.id}
              type="button"
              className={styles.demoBtn}
              disabled={loading}
              onClick={() => onLoadDemo(s.id)}
            >
              Демо: {s.label}
            </button>
          ))}
        </div>
      ) : null}
      <textarea
        className={styles.code}
        value={code}
        onChange={(e) => onCodeChange(e.target.value)}
        placeholder="Вставьте код сюда — или выберите демо выше"
        aria-label="Исходный код"
        disabled={loading}
      />
      <div className={styles.actions}>
        <Button onClick={onAnalyze} disabled={!canAnalyze}>
          {loading ? "Разбираем…" : "Разобрать"}
        </Button>
      </div>
    </section>
  );
}
