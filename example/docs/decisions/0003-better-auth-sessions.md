# 0003. Better Auth sessions with idle and absolute limits

Status: accepted (starter kit). Replaces the older rule of short access tokens plus rotating refresh tokens.

## Context

Void's auth is Better Auth with database sessions in HttpOnly cookies. Better Auth has an idle limit but no absolute limit.

## Decision

Use Better Auth sessions. Idle limit in `auth.ts` (default 7 days, refreshed daily). Absolute limit of 30 days in `middleware/02.session-limit.ts`: an older session is revoked and the request gets 401 `SESSION_EXPIRED`. No access or refresh tokens. Sign-in rate limit stored in the database.

## Alternatives

- Short-lived access token + rotating refresh token: more moving parts, and Void doesn't wire it.

## Consequences

- Revoking a session works on the next request (Void doesn't turn on Better Auth's cookie cache).
- Limits live in `src/server/auth/session-limits.ts`.
