# 0001. Void is the base, pinned to one exact version

Status: accepted (starter kit)

## Context

Void (VoidZero, owned by Cloudflare) gives folders, routing, Drizzle through `void/db`, Better Auth wiring, migrations, resource setup and deploy to Cloudflare. It releases every few days.

## Decision

Build on Void. Pin `void` and `@void/*` to one exact version in `package.json` (no `^`). Commit `void.lock.json`. Upgrade on purpose about once a month, or at once for a security fix, following `docs/void.md`.

## Alternatives

- Own Hono + Wrangler + Drizzle setup: full control, but we maintain everything Void now does.
- Void with a `^` range: new versions arrive without review.

## Consequences

- Void's docs in `node_modules/void/docs/` always match the code. Agents read them there.
- Each upgrade is a small planned change with `vp check`, `npm test` and a staging deploy.
