import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import { PLANS } from "@kodiai/shared";
import { PlanCard } from "./PlanCard";

describe("PlanCard", () => {
  test("calls onSelect with plan id", async () => {
    const onSelect = vi.fn();
    render(<PlanCard plan={PLANS.basic} onSelect={onSelect} />);
    await userEvent.click(screen.getByRole("button", { name: "Оформить (демо)" }));
    expect(onSelect).toHaveBeenCalledWith("basic");
  });

  test("disables when current", () => {
    render(<PlanCard plan={PLANS.advanced} current onSelect={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Текущий тариф" })).toBeDisabled();
  });

  test("featured and loading", () => {
    render(<PlanCard plan={PLANS.exclusive} featured loading onSelect={vi.fn()} />);
    expect(screen.getByRole("button", { name: "Оформить (демо)" })).toBeDisabled();
  });
});
