import { and, eq } from "drizzle-orm";
import { PLANS, TRIAL_MESSAGES_PER_DAY, type PlanId } from "@kodiai/shared";
import { db } from "../db/client";
import { subscription, usageDaily } from "../db/schema";

export function todayKey(d = new Date()): string {
  return d.toISOString().slice(0, 10);
}

export async function getActivePlan(userId: string): Promise<PlanId | null> {
  const rows = await db
    .select()
    .from(subscription)
    .where(and(eq(subscription.userId, userId), eq(subscription.status, "active")))
    .limit(1);
  const planId = rows[0]?.planId;
  if (planId === "basic" || planId === "advanced" || planId === "exclusive") {
    return planId;
  }
  return null;
}

export async function getDailyUsage(userId: string, day = todayKey()): Promise<number> {
  const rows = await db
    .select()
    .from(usageDaily)
    .where(and(eq(usageDaily.userId, userId), eq(usageDaily.day, day)))
    .limit(1);
  return rows[0]?.messageCount ?? 0;
}

export async function getQuota(userId: string) {
  const planId = await getActivePlan(userId);
  const limit = planId ? PLANS[planId].messagesPerDay : TRIAL_MESSAGES_PER_DAY;
  const maxTokens = planId ? PLANS[planId].maxTokens : 512;
  const used = await getDailyUsage(userId);
  return { planId, limit, used, remaining: Math.max(0, limit - used), maxTokens };
}

export async function assertCanSend(userId: string) {
  const q = await getQuota(userId);
  if (q.remaining <= 0) {
    return { ok: false as const, quota: q };
  }
  return { ok: true as const, quota: q };
}

export async function incrementUsage(userId: string, day = todayKey()) {
  const rows = await db
    .select()
    .from(usageDaily)
    .where(and(eq(usageDaily.userId, userId), eq(usageDaily.day, day)))
    .limit(1);
  if (rows[0]) {
    await db
      .update(usageDaily)
      .set({ messageCount: rows[0].messageCount + 1 })
      .where(eq(usageDaily.id, rows[0].id));
    return;
  }
  await db.insert(usageDaily).values({
    id: crypto.randomUUID(),
    userId,
    day,
    messageCount: 1,
  });
}
