import { describe, expect, test } from "bun:test";
import { PLANS, PLAN_IDS, TRIAL_MESSAGES_PER_DAY } from "./plans";

describe("plans", () => {
  test("three tiers with increasing quotas", () => {
    expect(PLAN_IDS).toEqual(["basic", "advanced", "exclusive"]);
    expect(PLANS.basic.messagesPerDay).toBeLessThan(PLANS.advanced.messagesPerDay);
    expect(PLANS.advanced.messagesPerDay).toBeLessThan(PLANS.exclusive.messagesPerDay);
    expect(TRIAL_MESSAGES_PER_DAY).toBe(5);
  });
});
