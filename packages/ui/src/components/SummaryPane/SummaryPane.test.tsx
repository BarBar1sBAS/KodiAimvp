import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { SummaryPane } from "./SummaryPane";

describe("SummaryPane", () => {
  test("empty", () => {
    render(<SummaryPane analysis={null} />);
    expect(screen.getByText(/краткая сводка/)).toBeInTheDocument();
  });

  test("loading", () => {
    render(<SummaryPane analysis={null} loading />);
    expect(screen.getByText(/Собираем понятный разбор/)).toBeInTheDocument();
  });

  test("renders findings", () => {
    render(
      <SummaryPane
        analysis={{
          summary: "Список пустой.",
          fixedCode: "x",
          findings: [{ level: "critical", title: "IndexError", why: "Нет проверки." }],
        }}
      />,
    );
    expect(screen.getByText("Список пустой.")).toBeInTheDocument();
    expect(screen.getByText("Критично")).toBeInTheDocument();
    expect(screen.getByText("IndexError")).toBeInTheDocument();
  });
});
