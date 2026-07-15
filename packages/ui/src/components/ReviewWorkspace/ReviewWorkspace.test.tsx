import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { ReviewWorkspace } from "./ReviewWorkspace";

const base = {
  code: "x=1",
  language: "python",
  analysis: null as null,
  fixedCode: null as null,
  messages: [],
  onCodeChange: vi.fn(),
  onLanguageChange: vi.fn(),
  onAnalyze: vi.fn(),
  onSend: vi.fn(),
};

describe("ReviewWorkspace", () => {
  test("shows four zone labels and error", () => {
    render(<ReviewWorkspace {...base} error="Сбой" />);
    expect(screen.getByLabelText("Вставка кода")).toBeInTheDocument();
    expect(screen.getByLabelText("Исправленный код")).toBeInTheDocument();
    expect(screen.getByLabelText("Сводка о коде")).toBeInTheDocument();
    expect(screen.getByLabelText("Вопросы по коду")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Сбой");
  });

  test("switches mobile tabs", async () => {
    render(<ReviewWorkspace {...base} analyzing sending />);
    await userEvent.click(screen.getByRole("tab", { name: "Сводка" }));
    expect(screen.getByRole("tab", { name: "Сводка" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.click(screen.getByRole("tab", { name: "Улучшенный" }));
    expect(screen.getByRole("tab", { name: "Улучшенный" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
    await userEvent.click(screen.getByRole("tab", { name: "Вопросы" }));
    expect(screen.getByRole("tab", { name: "Вопросы" })).toHaveAttribute(
      "aria-selected",
      "true",
    );
  });

  test("unlocks ask when analysis present", () => {
    render(
      <ReviewWorkspace
        {...base}
        analysis={{
          summary: "ok",
          fixedCode: "y",
          findings: [],
        }}
        fixedCode="y"
        askChips={["Вопрос демо?"]}
        onLoadDemo={vi.fn()}
      />,
    );
    expect(screen.queryByText(/Сначала вставьте код/)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Вопрос демо?" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Демо: Python" })).toBeInTheDocument();
  });
});
