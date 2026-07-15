import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { AuthForm } from "./AuthForm";

describe("AuthForm", () => {
  test("submits sign-in values", async () => {
    const onSubmit = vi.fn();
    render(
      <AuthForm mode="signin" onModeChange={vi.fn()} onSubmit={onSubmit} />,
    );
    await userEvent.type(screen.getByLabelText("Email"), "a@b.c");
    await userEvent.type(screen.getByLabelText("Пароль"), "password1");
    await userEvent.click(screen.getByRole("button", { name: "Войти" }));
    expect(onSubmit).toHaveBeenCalledWith({
      name: undefined,
      email: "a@b.c",
      password: "password1",
    });
  });

  test("shows name field on signup and switches mode", async () => {
    const onModeChange = vi.fn();
    render(
      <AuthForm mode="signup" loading error="Ошибка" onModeChange={onModeChange} onSubmit={vi.fn()} />,
    );
    expect(screen.getByLabelText("Имя")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Ошибка");
    expect(screen.getByRole("button", { name: "Подождите…" })).toBeDisabled();
    await userEvent.click(screen.getByRole("button", { name: "Войти" }));
    expect(onModeChange).toHaveBeenCalledWith("signin");
  });

  test("switches to signup from signin", async () => {
    const onModeChange = vi.fn();
    render(
      <AuthForm mode="signin" onModeChange={onModeChange} onSubmit={vi.fn()} />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Зарегистрироваться" }));
    expect(onModeChange).toHaveBeenCalledWith("signup");
  });

  test("submits signup with name", async () => {
    const onSubmit = vi.fn();
    render(
      <AuthForm mode="signup" onModeChange={vi.fn()} onSubmit={onSubmit} />,
    );
    await userEvent.type(screen.getByLabelText("Имя"), "Анна");
    await userEvent.type(screen.getByLabelText("Email"), "a@b.c");
    await userEvent.type(screen.getByLabelText("Пароль"), "password1");
    await userEvent.click(screen.getByRole("button", { name: "Создать аккаунт" }));
    expect(onSubmit).toHaveBeenCalledWith({
      name: "Анна",
      email: "a@b.c",
      password: "password1",
    });
  });
});
