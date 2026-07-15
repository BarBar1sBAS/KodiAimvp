import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { AskPane } from "./AskPane";

describe("AskPane", () => {
  test("locked without analysis", () => {
    render(<AskPane unlocked={false} messages={[]} onSend={vi.fn()} />);
    expect(screen.getByText(/Сначала вставьте код/)).toBeInTheDocument();
  });

  test("sends chip question", async () => {
    const onSend = vi.fn();
    render(<AskPane unlocked messages={[]} onSend={onSend} />);
    await userEvent.click(screen.getByRole("button", { name: "Объясни проще" }));
    expect(onSend).toHaveBeenCalledWith("Объясни проще");
  });

  test("renders messages", () => {
    render(
      <AskPane
        unlocked
        messages={[{ id: "1", role: "user", content: "Почему?" }]}
        onSend={vi.fn()}
      />,
    );
    expect(screen.getByText("Почему?")).toBeInTheDocument();
  });

  test("disables chips while sending", () => {
    render(<AskPane unlocked messages={[]} sending onSend={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Объясни проще" })).toBeDisabled();
  });

  test("empty assistant content shows ellipsis", () => {
    render(
      <AskPane
        unlocked
        messages={[{ id: "1", role: "assistant", content: "" }]}
        onSend={vi.fn()}
      />,
    );
    expect(screen.getByText("…")).toBeInTheDocument();
  });

  test("uses custom askChips", async () => {
    const onSend = vi.fn();
    render(
      <AskPane
        unlocked
        messages={[]}
        askChips={["Вопрос из демо"]}
        onSend={onSend}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Вопрос из демо" }));
    expect(onSend).toHaveBeenCalledWith("Вопрос из демо");
  });
});
