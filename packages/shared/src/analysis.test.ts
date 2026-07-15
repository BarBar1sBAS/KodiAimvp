import { describe, expect, test } from "bun:test";
import { analysisResultSchema, analyzeSchema, FINDING_LEVEL_LABELS } from "./analysis";

describe("analysis schemas", () => {
  test("analyzeSchema requires code", () => {
    expect(analyzeSchema.safeParse({ code: "x = 1" }).success).toBe(true);
    expect(analyzeSchema.safeParse({ code: "" }).success).toBe(false);
  });

  test("analysisResultSchema accepts valid payload", () => {
    const parsed = analysisResultSchema.safeParse({
      summary: "Список пустой — индекс падает.",
      fixedCode: "arr = []\nif arr:\n    print(arr[0])",
      findings: [
        { level: "critical", title: "IndexError", why: "Нет проверки длины." },
      ],
    });
    expect(parsed.success).toBe(true);
    expect(FINDING_LEVEL_LABELS.critical).toBe("Критично");
  });
});
