// Session limits in one place. auth.ts uses the idle limit, middleware uses the absolute limit.
const DAY_SECONDS = 60 * 60 * 24;

// Idle limit: a session not used for this long expires (Better Auth expiresIn).
export const IDLE_SESSION_LIMIT_SECONDS = 7 * DAY_SECONDS;

// How often an active session's expiry moves forward (Better Auth updateAge).
export const SESSION_REFRESH_SECONDS = DAY_SECONDS;

// Absolute limit: no session lives longer than this, active or not.
export const ABSOLUTE_SESSION_LIMIT_MS = 30 * DAY_SECONDS * 1000;
