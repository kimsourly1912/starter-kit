# Changelog

Each entry says what changed and what an older app should copy.

## 0.1.0 (2026-12-18)

First release, for Void 1.18.1, Vite+ 1.11.0, Nuxt UI 4.13.3.

- Setup script for fullstack, backend and frontend apps.
- Agent docs: root `AGENTS.md` block, `src/server/AGENTS.md`, `src/app/AGENTS.md`, `docs/` with standards, guides, feature templates and 7 decisions.
- Server base: one error format (`createAppError`), JSON for unknown `/api` errors, request ids, `requireActor` with default-deny policies, 30-day absolute session limit, batch guards for `db.batch`.
- Frontend base: Nuxt UI on Void Vue pages, `readApiError` for both error shapes.
- Kit tests: doc size limits and layer rules.
- Example app: notes with sign-in, revisions and 409, history rows in the same batch, cursor pages.

Older apps: none yet.
