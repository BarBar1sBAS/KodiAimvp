import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { ChatComposer } from "./ChatComposer";

describe("ChatComposer", () => {
  test("sends trimmed message and clears", async () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} />);
    const box = screen.getByLabelText("Сообщение");
    await userEvent.type(box, "  Привет  ");
    await userEvent.click(screen.getByRole("button", { name: "Отправить" }));
    expect(onSend).toHaveBeenCalledWith("Привет");
    expect(box).toHaveValue("");
  });

  test("enter submits, shift-enter does not; disabled skips", async () => {
    const onSend = vi.fn();
    const { rerender } = render(<ChatComposer onSend={onSend} />);
    const box = screen.getByLabelText("Сообщение");
    await userEvent.type(box, "hi{Enter}");
    expect(onSend).toHaveBeenCalledWith("hi");

    onSend.mockClear();
    rerender(<ChatComposer onSend={onSend} disabled />);
    await userEvent.type(screen.getByLabelText("Сообщение"), "x{Enter}");
    expect(onSend).not.toHaveBeenCalled();

    rerender(<ChatComposer onSend={onSend} loading />);
    expect(screen.getByRole("button", { name: "…" })).toBeDisabled();
  });

  test("empty submit ignored", async () => {
    const onSend = vi.fn();
    render(<ChatComposer onSend={onSend} />);
    expect(screen.getByRole("button", { name: "Отправить" })).toBeDisabled();
  });

  test("shift+enter does not send; loading blocks submit", async () => {
    const onSend = vi.fn();
    const { rerender } = render(<ChatComposer onSend={onSend} />);
    const box = screen.getByLabelText("Сообщение");
    await userEvent.type(box, "keep");
    fireEvent.keyDown(box, { key: "Enter", shiftKey: true });
    expect(onSend).not.toHaveBeenCalled();
    rerender(<ChatComposer onSend={onSend} loading />);
    fireEvent.submit(box.closest("form")!);
    expect(onSend).not.toHaveBeenCalled();
  });
});
