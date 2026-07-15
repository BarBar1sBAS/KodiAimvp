import { useState, type FormEvent } from "react";
import { Button } from "../Button";
import { Input } from "../Input";
import styles from "./AuthForm.module.css";

export type AuthMode = "signin" | "signup";

export type AuthFormValues = {
  name?: string;
  email: string;
  password: string;
};

export type AuthFormProps = {
  mode: AuthMode;
  loading?: boolean;
  error?: string;
  onModeChange: (mode: AuthMode) => void;
  onSubmit: (values: AuthFormValues) => void;
};

export function AuthForm({ mode, loading, error, onModeChange, onSubmit }: AuthFormProps) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    onSubmit({
      name: mode === "signup" ? name : undefined,
      email,
      password,
    });
  }

  return (
    <form className={styles.form} onSubmit={handleSubmit} noValidate>
      <h1 className={styles.title}>{mode === "signin" ? "Вход" : "Регистрация"}</h1>
      {mode === "signup" ? (
        <Input
          label="Имя"
          name="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          autoComplete="name"
          required
        />
      ) : null}
      <Input
        label="Email"
        name="email"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        autoComplete="email"
        required
      />
      <Input
        label="Пароль"
        name="password"
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete={mode === "signin" ? "current-password" : "new-password"}
        required
        minLength={8}
      />
      {error ? <p className={styles.error} role="alert">{error}</p> : null}
      <Button type="submit" disabled={loading}>
        {loading ? "Подождите…" : mode === "signin" ? "Войти" : "Создать аккаунт"}
      </Button>
      <p className={styles.switch}>
        {mode === "signin" ? "Нет аккаунта? " : "Уже есть аккаунт? "}
        <button
          type="button"
          className={styles.link}
          onClick={() => onModeChange(mode === "signin" ? "signup" : "signin")}
        >
          {mode === "signin" ? "Зарегистрироваться" : "Войти"}
        </button>
      </p>
    </form>
  );
}
