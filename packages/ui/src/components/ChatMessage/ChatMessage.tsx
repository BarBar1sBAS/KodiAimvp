import styles from "./ChatMessage.module.css";

export type ChatMessageProps = {
  role: "user" | "assistant";
  content: string;
};

export function ChatMessage({ role, content }: ChatMessageProps) {
  return (
    <div className={`${styles.row} ${styles[role]}`} data-role={role}>
      <div className={styles.bubble}>{content}</div>
    </div>
  );
}
