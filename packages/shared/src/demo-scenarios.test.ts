import { describe, expect, test } from "bun:test";
import {
  DEMO_SCENARIO_IDS,
  DEMO_SCENARIOS,
  getDemoScenario,
  matchDemoScenario,
  resolveDemoAnswer,
} from "./demo-scenarios";
import { analysisResultSchema } from "./analysis";

describe("demo-scenarios", () => {
  test("four landing languages with valid analysis", () => {
    expect(DEMO_SCENARIO_IDS).toEqual(["python", "javascript", "sql", "cpp"]);
    for (const id of DEMO_SCENARIO_IDS) {
      const parsed = analysisResultSchema.safeParse(DEMO_SCENARIOS[id].analysis);
      expect(parsed.success).toBe(true);
      expect(DEMO_SCENARIOS[id].chat.length).toBeGreaterThan(0);
    }
  });

  test("getDemoScenario falls back to python", () => {
    expect(getDemoScenario("unknown").id).toBe("python");
    expect(getDemoScenario("javascript").id).toBe("javascript");
  });

  test("matchDemoScenario by code body", () => {
    const js = DEMO_SCENARIOS.javascript;
    expect(matchDemoScenario(js.code, "python").id).toBe("javascript");
  });

  test("resolveDemoAnswer exact and fallback", () => {
    const py = DEMO_SCENARIOS.python;
    expect(resolveDemoAnswer(py, py.chat[0]!.q)).toBe(py.chat[0]!.a);
    expect(resolveDemoAnswer(py, "случайный вопрос")).toContain("готовых вопросов");
  });
});
