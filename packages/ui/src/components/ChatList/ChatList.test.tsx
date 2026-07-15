import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { ChatList } from "./ChatList";

describe("ChatList", () => {
  test("selects chat", async () => {
    const onSelect = vi.fn();
    render(
      <ChatList
        chats={[
          { id: "1", title: "Python" },
          { id: "2", title: "SQL" },
        ]}
        activeId="1"
        onSelect={onSelect}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "SQL" }));
    expect(onSelect).toHaveBeenCalledWith("2");
  });

  test("empty state", () => {
    render(<ChatList chats={[]} onSelect={vi.fn()} />);
    expect(screen.getByText(/Чатов пока нет/)).toBeInTheDocument();
  });
});
