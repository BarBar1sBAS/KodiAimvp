import { Hono } from "hono";
import { cors } from "hono/cors";
import { secureHeaders } from "hono/secure-headers";
import { auth } from "./lib/auth";
import { env } from "./lib/env";
import { rateLimit } from "./lib/rate-limit";
import { billingRoutes } from "./routes/billing";
import { chatRoutes } from "./routes/chats";
import "./db/client";

const app = new Hono();

app.use("*", secureHeaders());
app.use(
  "*",
  cors({
    origin: env.webOrigin,
    credentials: true,
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  }),
);

app.get("/health", (c) => c.json({ ok: true, service: "kodiai-api" }));

app.on(["POST", "GET"], "/api/auth/*", async (c) => {
  const ip = c.req.header("x-forwarded-for") ?? "local";
  const rl = rateLimit(`auth:${ip}`, 60, 60_000);
  if (!rl.ok) {
    return c.json({ error: "Too many requests", retryAfterSec: rl.retryAfterSec }, 429);
  }
  return auth.handler(c.req.raw);
});

app.route("/api/billing", billingRoutes);
app.route("/api/chats", chatRoutes);

console.log(`Коди.АИ API → http://localhost:${env.port}`);

export default {
  port: env.port,
  fetch: app.fetch,
};
