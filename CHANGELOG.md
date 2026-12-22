# Changelog

Each entry says what changed and what an older app should copy.

## 0.1.1 (2026-12-22)

The setup script works on Windows.

- `apply.mjs` starts `void` and `vp` with Node itself instead of `npx`, which Node can't start on Windows. When a command fails, the script now prints why.
- `vp fmt` now runs before the script changes `vite.config.ts`. Before, it failed on every system for fullstack and frontend apps, because the config already imported `@nuxt/ui` and that isn't installed yet.
- New `.gitattributes` (LF everywhere) in the kit and in every new app. `--check` ignores CRLF.
- The printed next steps use `npx` and one command per step, so they work in PowerShell.
- New `--strict` flag: exits with an error when a step is left to do by hand.
- CI sets up a fresh Void app on Linux and Windows.

Older apps: copy `template/.gitattributes` to the app's root, then run `git add --renormalize .` and commit. No code changed.

## 0.1.0 (2026-12-18)

First release, for Void 1.18.1, Vite+ 1.11.0, Nuxt UI 4.13.3.

- Setup script for fullstack, backend and frontend apps.
- Agent docs: root `AGENTS.md` block, `src/server/AGENTS.md`, `src/app/AGENTS.md`, `docs/` with standards, guides, feature templates and 7 decisions.
- Server base: one error format (`createAppError`), JSON for unknown `/api` errors, request ids, `requireActor` with default-deny policies, 30-day absolute session limit, batch guards for `db.batch`.
- Frontend base: Nuxt UI on Void Vue pages, `readApiError` for both error shapes.
- Kit tests: doc size limits and layer rules.
- Example app: notes with sign-in, revisions and 409, history rows in the same batch, cursor pages.

Older apps: none yet.
