import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { AppShell } from "./AppShell";

describe("AppShell", () => {
  test("shows brand and fires new chat", async () => {
    const onNewChat = vi.fn();
    render(
      <AppShell planId="basic" userName="Аня" sidebar={<div>list</div>} onNewChat={onNewChat}>
        <div>content</div>
      </AppShell>,
    );
    expect(screen.getByText(/Коди\./)).toBeInTheDocument();
    expect(screen.getByText("Аня")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Новый чат" }));
    expect(onNewChat).toHaveBeenCalledOnce();
  });

  test("fires pricing signout and brand", async () => {
    const onPricing = vi.fn();
    const onSignOut = vi.fn();
    const onBrandClick = vi.fn();
    render(
      <AppShell
        planId={null}
        sidebar={<div />}
        onPricing={onPricing}
        onSignOut={onSignOut}
        onBrandClick={onBrandClick}
      >
        <div />
      </AppShell>,
    );
    await userEvent.click(screen.getByRole("button", { name: /Коди\./ }));
    await userEvent.click(screen.getByRole("button", { name: "Тарифы" }));
    await userEvent.click(screen.getByRole("button", { name: "Выйти" }));
    expect(onBrandClick).toHaveBeenCalledOnce();
    expect(onPricing).toHaveBeenCalledOnce();
    expect(onSignOut).toHaveBeenCalledOnce();
  });
});
