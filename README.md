# starter-kit

A starter kit for new web apps on [Void](https://void.cloud). It gives every app the same agent docs, coding standards, layers and checks, so an AI agent (or a person) writes code the same way in every project.

Kit version: see `VERSION`. Changes: `CHANGELOG.md`.

## What is in the kit

| Folder | What it holds |
| --- | --- |
| `template/` | The files the setup script copies into an app: `AGENTS.md` rules, `docs/`, server and frontend base code, kit tests. |
| `scripts/apply.mjs` | The setup script. Node built-ins only. `scripts/manifest.mjs` lists which files go to which app type. |
| `example/` | A full app built with the kit: notes with sign-in. Copy patterns from here. CI runs its checks and tests. |
| `optional/` | Notes on things the kit leaves out of v1 and how to add them. |

## Start a new app

Needs Node 24.22 or newer. Works on Linux, macOS and Windows; CI runs these steps on Linux and Windows.

```sh
npx create-void@1.18.1 my-app        # pick the Vue framework; sqlite for fullstack or backend, static for frontend
cd my-app
node ../starter-kit/scripts/apply.mjs fullstack   # or backend, or frontend
```

Then follow the "Next steps" the script prints. For a fullstack app they are:

1. `npm install --save-exact @nuxt/ui@4.13.3 tailwindcss@4.3.5`
2. `npx void db generate` (writes the auth tables migration)
3. Fill the TODOs in `AGENTS.md` and `docs/current-state.md`.
4. `npx vp check --fix`, then `npx vp check`, then `npm test`

A backend-only app also deletes `pages/` and removes `@void/vue`. A frontend-only app gets no server code, no database files and no server docs.

`--dry-run` shows what the script would do. `--strict` makes it exit with an error when it had to leave one of its own steps to you. It never overwrites a file that exists, so running it twice is safe.

## What the script does

1. Makes `CLAUDE.md` (`@AGENTS.md`), so Claude Code reads the same rules as other agents.
2. Adds the kit's rules to `AGENTS.md`, below Void's own section. `void init` rewrites only Void's section, so the kit's text survives Void upgrades.
3. Copies the docs and base code for the app type.
4. Pins `void` and `@void/*` to one exact version and adds the `#server/*`, `#shared/*` and `#app/*` import aliases.
5. Turns on `csp: true` and `routing.alwaysUseHttps`, adds the Oxlint rule that only repositories import `void/db`, and sets up Nuxt UI.
6. Adds the batch-guard migration (row-count checks inside one `db.batch`).
7. Formats what it wrote, then runs `void prepare` and `void init`, so Void links its agent skills now that `CLAUDE.md` exists.

If a config file doesn't look the way the script expects, it changes nothing in that file and prints the step to do by hand.

## Without an AI agent

Everything works by hand. The rules are plain text in `AGENTS.md` and `docs/`. For a new feature, follow `docs/guides/start-a-feature.md` and fill `docs/features/_template-lite.md`. Copy the shape of `example/src/server/features/notes/`.

## Keep an app up to date

The app records its kit version at the top of the kit block in `AGENTS.md`. Each kit release says in `CHANGELOG.md` which files to copy into older apps.

Files marked `kit` in `scripts/manifest.mjs` stay the same in every app. Check them with:

```sh
node ../starter-kit/scripts/apply.mjs --check
```

Files marked `project` (docs, policies, `auth.ts`) are copied once; after that the app owns them.

## Change the kit

1. Change `template/` and the same files in `example/`.
2. In `example/`: `npm ci`, `npx vp check`, `npm test`, and `node ../scripts/apply.mjs --check`.
3. Bump `VERSION` and add a `CHANGELOG.md` entry that says what old apps should copy.
