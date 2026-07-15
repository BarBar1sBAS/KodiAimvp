import styles from "./ChatList.module.css";

export type ChatListItem = {
  id: string;
  title: string;
};

export type ChatListProps = {
  chats: ChatListItem[];
  activeId?: string | null;
  onSelect: (id: string) => void;
};

export function ChatList({ chats, activeId, onSelect }: ChatListProps) {
  if (chats.length === 0) {
    return <p className={styles.empty}>Чатов пока нет — создайте первый.</p>;
  }
  return (
    <ul className={styles.list} aria-label="Список чатов">
      {chats.map((c) => (
        <li key={c.id}>
          <button
            type="button"
            className={[styles.item, c.id === activeId ? styles.active : ""]
              .filter(Boolean)
              .join(" ")}
            onClick={() => onSelect(c.id)}
            aria-current={c.id === activeId ? "true" : undefined}
          >
            {c.title}
          </button>
        </li>
      ))}
    </ul>
  );
}
