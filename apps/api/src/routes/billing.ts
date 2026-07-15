import { Hono } from "hono";
import { eq } from "drizzle-orm";
import { demoCheckoutSchema, PLANS } from "@kodiai/shared";
import { db } from "../db/client";
import { subscription } from "../db/schema";
import { isResponse, requireUser } from "../lib/session";
import { getQuota } from "../lib/quota";

export const billingRoutes = new Hono();

billingRoutes.get("/me", async (c) => {
  const user = await requireUser(c);
  if (isResponse(user)) return user;
  const quota = await getQuota(user.id);
  return c.json({
    planId: quota.planId,
    plan: quota.planId ? PLANS[quota.planId] : null,
    quota: {
      used: quota.used,
      limit: quota.limit,
      remaining: quota.remaining,
    },
  });
});

billingRoutes.get("/plans", (c) => {
  return c.json({ plans: Object.values(PLANS) });
});

billingRoutes.post("/demo-checkout", async (c) => {
  const user = await requireUser(c);
  if (isResponse(user)) return user;

  const body = await c.req.json().catch(() => null);
  const parsed = demoCheckoutSchema.safeParse(body);
  if (!parsed.success) {
    return c.json({ error: "Invalid body", details: parsed.error.flatten() }, 400);
  }

  const existing = await db
    .select()
    .from(subscription)
    .where(eq(subscription.userId, user.id))
    .limit(1);

  if (existing[0]) {
    await db
      .update(subscription)
      .set({
        planId: parsed.data.planId,
        status: "active",
        source: "demo",
        updatedAt: new Date(),
      })
      .where(eq(subscription.id, existing[0].id));
  } else {
    await db.insert(subscription).values({
      id: crypto.randomUUID(),
      userId: user.id,
      planId: parsed.data.planId,
      status: "active",
      source: "demo",
    });
  }

  const quota = await getQuota(user.id);
  return c.json({
    ok: true,
    planId: parsed.data.planId,
    plan: PLANS[parsed.data.planId],
    quota: {
      used: quota.used,
      limit: quota.limit,
      remaining: quota.remaining,
    },
  });
});
