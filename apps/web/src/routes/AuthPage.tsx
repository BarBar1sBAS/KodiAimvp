import { useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { AuthForm, type AuthFormValues, type AuthMode } from "@kodiai/ui";
import { authClient } from "../lib/auth-client";
import styles from "./AuthPage.module.css";

export function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  async function onSubmit(values: AuthFormValues) {
    setLoading(true);
    setError(undefined);
    try {
      if (mode === "signup") {
        const { error: err } = await authClient.signUp.email({
          name: values.name ?? "",
          email: values.email,
          password: values.password,
        });
        if (err) throw new Error(err.message ?? "Ошибка регистрации");
      } else {
        const { error: err } = await authClient.signIn.email({
          email: values.email,
          password: values.password,
        });
        if (err) throw new Error(err.message ?? "Ошибка входа");
      }
      await navigate({ to: "/app" });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Что-то пошло не так");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <p className={styles.brand}>
          Коди.<span>АИ</span>
        </p>
        <AuthForm
          mode={mode}
          loading={loading}
          error={error}
          onModeChange={setMode}
          onSubmit={onSubmit}
        />
      </div>
    </div>
  );
}
