import { useState, type FormEvent, type KeyboardEvent } from "react";
import { Button } from "../Button";
import styles from "./ChatComposer.module.css";

export type ChatComposerProps = {
  disabled?: boolean;
  loading?: boolean;
  placeholder?: string;
  onSend: (content: string) => void;
};

export function ChatComposer({
  disabled,
  loading,
  placeholder = "Спросите по коду…",
  onSend,
}: ChatComposerProps) {
  const [value, setValue] = useState("");

  function submit() {
    const content = value.trim();
    if (!content || disabled || loading) return;
    onSend(content);
    setValue("");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    submit();
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      submit();
    }
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <textarea
        className={styles.textarea}
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={disabled || loading}
        aria-label="Сообщение"
        rows={2}
      />
      <Button type="submit" disabled={disabled || loading || !value.trim()}>
        {loading ? "…" : "Отправить"}
      </Button>
    </form>
  );
}
