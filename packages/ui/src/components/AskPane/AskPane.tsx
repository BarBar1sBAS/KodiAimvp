import { QUICK_ASK_CHIPS } from "@kodiai/shared";
import { ChatComposer } from "../ChatComposer";
import { ChatMessage } from "../ChatMessage";
import styles from "./AskPane.module.css";

export type AskMessage = { id: string; role: "user" | "assistant"; content: string };

export type AskPaneProps = {
  unlocked: boolean;
  messages: AskMessage[];
  sending?: boolean;
  askChips?: readonly string[];
  onSend: (content: string) => void;
};

export function AskPane({
  unlocked,
  messages,
  sending,
  askChips,
  onSend,
}: AskPaneProps) {
  const chips = askChips && askChips.length > 0 ? askChips : QUICK_ASK_CHIPS;

  return (
    <section className={styles.pane} aria-label="Вопросы по коду">
      <h2 className={styles.title}>Спросить по коду</h2>
      {!unlocked ? (
        <p className={styles.lock}>Сначала вставьте код и нажмите «Разобрать».</p>
      ) : (
        <>
          <div className={styles.chips}>
            {chips.map((chip) => (
              <button
                key={chip}
                type="button"
                className={styles.chip}
                disabled={sending}
                onClick={() => onSend(chip)}
              >
                {chip}
              </button>
            ))}
          </div>
          <div className={styles.messages}>
            {messages.length === 0 ? (
              <p className={styles.emptyMsg}>Задайте короткий вопрос — ответ будет простым и по делу.</p>
            ) : (
              messages.map((m) => (
                <ChatMessage key={m.id} role={m.role} content={m.content || "…"} />
              ))
            )}
          </div>
          <ChatComposer loading={sending} onSend={onSend} />
        </>
      )}
    </section>
  );
}
