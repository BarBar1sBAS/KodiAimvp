import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { ChatMessage } from "./ChatMessage";

describe("ChatMessage", () => {
  test("renders assistant content with role", () => {
    render(<ChatMessage role="assistant" content="Разберём ошибку" />);
    expect(screen.getByText("Разберём ошибку")).toBeInTheDocument();
    expect(screen.getByText("Разберём ошибку").closest("[data-role]")).toHaveAttribute(
      "data-role",
      "assistant",
    );
  });

  test("renders user role", () => {
    render(<ChatMessage role="user" content="Привет" />);
    expect(screen.getByText("Привет").closest("[data-role]")).toHaveAttribute(
      "data-role",
      "user",
    );
  });
});
