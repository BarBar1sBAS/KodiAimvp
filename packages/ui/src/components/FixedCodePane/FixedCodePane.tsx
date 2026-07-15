import styles from "./FixedCodePane.module.css";

export type FixedCodePaneProps = {
  code: string | null;
  loading?: boolean;
};

export function FixedCodePane({ code, loading }: FixedCodePaneProps) {
  return (
    <section className={styles.pane} aria-label="Исправленный код">
      <h2 className={styles.title}>Улучшенный вариант</h2>
      {loading ? (
        <p className={styles.empty}>Готовим разбор…</p>
      ) : code ? (
        <pre className={styles.code}>
          <code>{code}</code>
        </pre>
      ) : (
        <p className={styles.empty}>После «Разобрать» здесь появится исправленный код.</p>
      )}
    </section>
  );
}
