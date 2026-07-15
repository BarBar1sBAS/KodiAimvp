import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { FixedCodePane } from "./FixedCodePane";

describe("FixedCodePane", () => {
  test("empty state", () => {
    render(<FixedCodePane code={null} />);
    expect(screen.getByText(/После «Разобрать»/)).toBeInTheDocument();
  });

  test("loading state", () => {
    render(<FixedCodePane code={null} loading />);
    expect(screen.getByText("Готовим разбор…")).toBeInTheDocument();
  });

  test("shows code", () => {
    render(<FixedCodePane code="print(1)" />);
    expect(screen.getByText("print(1)")).toBeInTheDocument();
  });
});
