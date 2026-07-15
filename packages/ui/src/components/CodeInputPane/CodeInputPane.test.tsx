import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { CodeInputPane } from "./CodeInputPane";

describe("CodeInputPane", () => {
  test("disables analyze when empty", () => {
    render(
      <CodeInputPane
        code=""
        language="python"
        onCodeChange={vi.fn()}
        onLanguageChange={vi.fn()}
        onAnalyze={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: "Разобрать" })).toBeDisabled();
  });

  test("fires analyze and language change", async () => {
    const onAnalyze = vi.fn();
    const onLanguageChange = vi.fn();
    const onCodeChange = vi.fn();
    render(
      <CodeInputPane
        code="x=1"
        language="python"
        onCodeChange={onCodeChange}
        onLanguageChange={onLanguageChange}
        onAnalyze={onAnalyze}
      />,
    );
    await userEvent.selectOptions(screen.getByLabelText("Язык"), "javascript");
    expect(onLanguageChange).toHaveBeenCalledWith("javascript");
    await userEvent.type(screen.getByLabelText("Исходный код"), "y");
    expect(onCodeChange).toHaveBeenCalled();
    await userEvent.click(screen.getByRole("button", { name: "Разобрать" }));
    expect(onAnalyze).toHaveBeenCalledOnce();
  });

  test("shows loading label", () => {
    render(
      <CodeInputPane
        code="x"
        language="python"
        loading
        onCodeChange={vi.fn()}
        onLanguageChange={vi.fn()}
        onAnalyze={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: "Разбираем…" })).toBeDisabled();
  });

  test("loads demo scenario", async () => {
    const onLoadDemo = vi.fn();
    render(
      <CodeInputPane
        code=""
        language="python"
        onCodeChange={vi.fn()}
        onLanguageChange={vi.fn()}
        onAnalyze={vi.fn()}
        onLoadDemo={onLoadDemo}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "Демо: JS" }));
    expect(onLoadDemo).toHaveBeenCalledWith("javascript");
  });
});
