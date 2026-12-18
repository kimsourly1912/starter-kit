# Security standard

<!-- only:fullstack,backend -->
## Auth

- Better Auth through Void: server-side sessions in HttpOnly, Secure cookies. No access tokens or refresh tokens.
- Idle limit in `auth.ts` (`session.expiresIn`, default 7 days). Absolute limit in `middleware/02.session-limit.ts` (default 30 days): an older session is revoked and gets 401 `SESSION_EXPIRED`. Both values live in `src/server/auth/session-limits.ts`.
- Sign-in rate limit: Better Auth `rateLimit` with `storage: "database"`, so all Worker instances share one count.

## The actor and policies

- `requireActor({ context: c, policy })` is the first line of every handler, loader and action that needs a user. It returns `{ userId }` built from the session.
- Policies live in one list, `src/server/auth/policies.ts`. Default deny: an unknown policy name is a 500. Exact names, no wildcards.
- Never compare role names or email domains in routes, pages or components. Add a policy.
- Never accept a user id, role, owner or policy from the client.

## Data scoping

- Every query on a user's data filters by `userId` from the actor. A repository function for user data takes `userId` as a required option.
- Another user's row answers 404, never 403, so ids can't be probed.
- Multi-tenant (`tenant_id`) is not in v1. Add it with a decision when a project needs it.

## Requests

- Page actions get Void's origin check (cross-origin gets 403). API routes take JSON only. A route that must accept a plain form post adds Hono's `csrf()` middleware.
- `csp: true` in `void.config.ts` from the first commit. No inline scripts or styles.
- `routing.alwaysUseHttps: true`.

## Secrets and logs

- Env values are typed in `env.ts`; `void env check` validates them.
- Secrets go in with `void secret put`. Never in code, never in git, never in logs.
- Log with `getLogger()`. Never log passwords, tokens, cookies or whole request bodies.

## Route checklist

- [ ] Input validated with `withValidator`.
- [ ] `requireActor` first, with an exact policy.
- [ ] Every query scoped by `userId`.
- [ ] Edits send `expectedRevision`.
- [ ] Response is named fields only.
<!-- /only -->
<!-- only:frontend -->
## Client rules

- Never trust the screen. The server checks every action; hiding a button is not security.
- No secrets in client code. Anything in the bundle or in env values with a public prefix is public.
- Never store tokens in localStorage. Sessions use HttpOnly cookies the client can't read.
- Never build HTML from user text (`v-html`). CSP blocks inline scripts and styles.
<!-- /only -->
