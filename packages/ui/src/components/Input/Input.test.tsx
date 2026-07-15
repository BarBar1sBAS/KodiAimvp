import { render, screen } from "@testing-library/react";
import { describe, expect, test } from "vitest";
import { Input } from "./Input";

describe("Input", () => {
  test("associates label and shows error", () => {
    render(<Input label="Email" name="email" error="Некорректный email" />);
    expect(screen.getByLabelText("Email")).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Некорректный email");
  });

  test("without error and with id", () => {
    render(<Input label="Имя" id="name-field" className="x" />);
    expect(screen.getByLabelText("Имя")).toHaveAttribute("id", "name-field");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  test("falls back to label as id", () => {
    render(<Input label="Ник" />);
    expect(screen.getByLabelText("Ник")).toHaveAttribute("id", "Ник");
  });
});
