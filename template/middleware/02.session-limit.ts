import { defineMiddleware } from "void";
import { getAuth, getSession } from "void/auth";
import { createAppError } from "#server/http/app-error";
import { ABSOLUTE_SESSION_LIMIT_MS } from "#server/auth/session-limits";

// Better Auth sessions only slide forward (idle limit, set in auth.ts).
// This adds the absolute limit: a session older than ABSOLUTE_SESSION_LIMIT_MS is revoked and gets 401.
export default defineMiddleware(async (c, next) => {
  const current = getSession();
  if (current) {
    const age = Date.now() - new Date(current.session.createdAt).getTime();
    if (age > ABSOLUTE_SESSION_LIMIT_MS) {
      await getAuth(c).api.revokeSession({
        headers: c.req.raw.headers,
        body: { token: current.session.token },
      });
      throw createAppError({ code: "SESSION_EXPIRED", status: 401, message: "Session expired" });
    }
  }
  await next();
});
