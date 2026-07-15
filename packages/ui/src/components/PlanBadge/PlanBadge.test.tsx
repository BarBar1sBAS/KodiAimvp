import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { PlanBadge } from "./PlanBadge";

describe("PlanBadge", () => {
  test("shows trial when no plan", () => {
    render(<PlanBadge planId={null} />);
    expect(screen.getByText("Пробный")).toBeInTheDocument();
  });

  test("shows all plan names", () => {
    const { rerender } = render(<PlanBadge planId="basic" />);
    expect(screen.getByText("Базовая")).toBeInTheDocument();
    rerender(<PlanBadge planId="advanced" />);
    expect(screen.getByText("Продвинутая")).toBeInTheDocument();
    rerender(<PlanBadge planId="exclusive" />);
    expect(screen.getByText("Эксклюзивная")).toBeInTheDocument();
  });
});
