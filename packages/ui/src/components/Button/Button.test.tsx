import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { Button } from "./Button";

describe("Button", () => {
  test("renders label and fires click", async () => {
    const onClick = vi.fn();
    render(<Button onClick={onClick}>Войти</Button>);
    await userEvent.click(screen.getByRole("button", { name: "Войти" }));
    expect(onClick).toHaveBeenCalledOnce();
  });

  test("respects disabled", async () => {
    const onClick = vi.fn();
    render(
      <Button disabled onClick={onClick}>
        Оформить
      </Button>,
    );
    await userEvent.click(screen.getByRole("button", { name: "Оформить" }));
    expect(onClick).not.toHaveBeenCalled();
  });

  test("variants and className", () => {
    const { rerender } = render(
      <Button variant="ghost" className="extra">
        Ghost
      </Button>,
    );
    expect(screen.getByRole("button")).toHaveClass("extra");
    rerender(<Button variant="danger">Danger</Button>);
    expect(screen.getByRole("button", { name: "Danger" })).toBeInTheDocument();
  });
});
