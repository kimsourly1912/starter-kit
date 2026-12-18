import { defineAuth } from "void/auth";
import {
  IDLE_SESSION_LIMIT_SECONDS,
  SESSION_REFRESH_SECONDS,
} from "./src/server/auth/session-limits";

// Better Auth through Void. Server-side sessions in HttpOnly cookies.
// The 30-day absolute limit lives in middleware/02.session-limit.ts.
export default defineAuth(({ defaults }) => ({
  ...defaults,
  session: { expiresIn: IDLE_SESSION_LIMIT_SECONDS, updateAge: SESSION_REFRESH_SECONDS },
  rateLimit: { enabled: true, storage: "database" },
}));
