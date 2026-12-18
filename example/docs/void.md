# Void

This app runs on Void **1.18.1**, pinned to that exact version in `package.json` (no `^`).

Void's own docs ship inside the package, matched to the installed version. Read them there, never from the web or memory:

| Job                                   | Void doc in `node_modules/void/docs/`            |
| ------------------------------------- | ------------------------------------------------ |
| Start, commands                       | `guide/quickstart.md`, `reference/cli.md`        |
| API routes, middleware, validation    | `guide/server-routing.md`                        |
| Pages, loaders, actions, forms        | `guide/pages-routing/`                           |
| Page errors (`_error`, `_not-found`)  | `guide/pages-routing/errors.md`                  |
| Database, migrations, triggers, batch | `guide/database.md`, `reference/cli/database.md` |
| Auth                                  | `guide/auth.md`, `reference/api/auth.md`         |
| Typed fetch                           | `guide/typed-fetch.md`                           |
| Request state                         | `guide/request-state.md`                         |
| Tests                                 | `guide/testing.md`                               |
| Env values                            | `guide/env-vars.md`                              |
| CSP                                   | `guide/pages-routing/content-security-policy.md` |
| Deploy                                | `guide/deployment.md`                            |
| Config                                | `reference/config.md`                            |

Use `grep -rn '<word>' node_modules/void/docs/` before reading a whole file.

## Void features this app uses

Typed fetch (`void/client`), `void/drizzle-zod` input schemas, `env.ts` with `void env check` (when the app has env values), `csp: true`, `routing.alwaysUseHttps`, page action origin check, Better Auth `rateLimit` on the database, `void db seed`, `createTestApp` and `createTestEnv` with `reset()`, `void/log`, `sqliteTrigger` for `updated_at`, `routeUrl()`, `useForm`, `requestLocal`.

## Known Void gaps

- Unknown errors on `/api` come back as plain text. `middleware/01.request.ts` turns them into the JSON error format.
- Better Auth has no absolute session limit. `middleware/02.session-limit.ts` adds it.
- `void gen model` writes routes with no `userId` scope and no revision check. Use it for the table only.
- `withValidator` errors use Void's own 400 shape. It is the one accepted exception to the error format.
- `requireAuth()` answers a plain-text 401. `requireActor` uses `getUser()` instead, so the API answers 401 in the JSON format.
- `void init` copies Void's TypeScript paths into `tsconfig.json`. If `@auth-schema` stops resolving, run `void prepare`, then `void init`.
- `createTestApp()` serves the last build. `npm test` builds first; a bare `vp test` tests old code.

## Upgrading Void

About once a month, or at once for a security fix:

1. Read what changed between the two versions (Void's releases and the diff of `node_modules/void/docs/`).
2. Bump `void` and `@void/*` to the same exact version.
3. Run `void init` (keeps the kit's text outside Void's markers in `AGENTS.md`), then `vp check --fix`.
4. `vp check`, `vp test`, then deploy to staging.
5. Update the version at the top of this file.
