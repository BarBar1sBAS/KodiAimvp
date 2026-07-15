import {
  FINDING_LEVEL_LABELS,
  type AnalysisResult,
  type FindingLevel,
} from "@kodiai/shared";
import styles from "./SummaryPane.module.css";

export type SummaryPaneProps = {
  analysis: AnalysisResult | null;
  loading?: boolean;
};

export function SummaryPane({ analysis, loading }: SummaryPaneProps) {
  return (
    <section className={styles.pane} aria-label="Сводка о коде">
      <h2 className={styles.title}>Сводка</h2>
      {loading ? (
        <p className={styles.empty}>Собираем понятный разбор…</p>
      ) : !analysis ? (
        <p className={styles.empty}>
          Здесь будет краткая сводка простым языком — без сложных терминов.
        </p>
      ) : (
        <>
          <p className={styles.summary}>{analysis.summary}</p>
          <ul className={styles.list}>
            {analysis.findings.map((f, i) => (
              <li key={`${f.level}-${i}`} className={styles.item}>
                <span className={`${styles.badge} ${styles[f.level as FindingLevel]}`}>
                  {FINDING_LEVEL_LABELS[f.level]}
                </span>
                <p className={styles.itemTitle}>{f.title}</p>
                <p className={styles.why}>{f.why}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
