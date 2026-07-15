import type { Context } from "hono";
import { auth, type SessionUser } from "./auth";

export async function requireUser(c: Context): Promise<SessionUser | Response> {
  const session = await auth.api.getSession({ headers: c.req.raw.headers });
  if (!session?.user) {
    return c.json({ error: "Unauthorized" }, 401);
  }
  return session.user as SessionUser;
}

export function isResponse(v: SessionUser | Response): v is Response {
  return v instanceof Response;
}
