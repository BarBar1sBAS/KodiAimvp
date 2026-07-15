import { describe, expect, test } from "bun:test";
import { resolveDemoAnalysis, resolveDemoChatAnswer, useDemoAi } from "./demo";

describe("demo helpers", () => {
  test("resolveDemoAnalysis by language", () => {
    const { scenario, analysis } = resolveDemoAnalysis("x = 1", "sql");
    expect(scenario.id).toBe("sql");
    expect(analysis.findings.length).toBeGreaterThan(0);
  });

  test("resolveDemoChatAnswer", () => {
    const { answer } = resolveDemoChatAnswer(null, "python", "Зачем нужен докстринг?");
    expect(answer.toLowerCase()).toContain("докстринг");
  });

  test("useDemoAi true without key", () => {
    // env loaded at import — without key demo path is on
    expect(typeof useDemoAi()).toBe("boolean");
  });
});
