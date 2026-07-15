import { describe, expect, test } from "bun:test";
import {
  buildCodeContext,
  extractDelta,
  extractJsonObject,
  parseAnalysisResult,
} from "./deepseek";

describe("extractDelta", () => {
  test("parses content delta", () => {
    const line = 'data: {"choices":[{"delta":{"content":"Привет"}}]}';
    expect(extractDelta(line)).toBe("Привет");
  });

  test("ignores done and junk", () => {
    expect(extractDelta("data: [DONE]")).toBeNull();
    expect(extractDelta("event: ping")).toBeNull();
  });
});

describe("parseAnalysisResult", () => {
  test("parses fenced json", () => {
    const raw = `\`\`\`json
{"summary":"Ошибка индекса","fixedCode":"x=1","findings":[{"level":"critical","title":"IndexError","why":"Список пуст"}]}
\`\`\``;
    const r = parseAnalysisResult(raw);
    expect(r.summary).toBe("Ошибка индекса");
    expect(r.findings[0]?.level).toBe("critical");
  });

  test("rejects bad payload", () => {
    expect(() => parseAnalysisResult("{}")).toThrow();
  });
});

describe("extractJsonObject", () => {
  test("slices object from noise", () => {
    expect(extractJsonObject('note {"a":1} end')).toBe('{"a":1}');
  });
});

describe("buildCodeContext", () => {
  test("includes summary when valid", () => {
    const ctx = buildCodeContext("print(1)", JSON.stringify({ summary: "ok" }));
    expect(ctx).toContain("print(1)");
    expect(ctx).toContain("ok");
  });
});
