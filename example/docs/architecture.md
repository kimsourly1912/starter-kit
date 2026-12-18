# Architecture

How the app is built, who owns each part, and where code goes. The kit's example app shows every layer once.

## Who owns what

| Who                   | Owns                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------- |
| Void (pinned version) | Root folders, routing, `void/db` (Drizzle), auth wiring (Better Auth), migrations, resources, deploy    |
| The kit               | Layers, security rules, error format, revisions and 409, feature templates, review checklist, decisions |
| This project          | Its features, its data model, its docs, filled in                                                       |

## Request flow

```text
Request
  -> middleware/01.request.ts       request id, JSON for unknown /api errors
  -> middleware/02.session-limit.ts 30-day absolute session limit
  -> route handler or page loader   validate input, requireActor, call one service
  -> service                        rules, revision check, one runBatch
  -> repository                     Drizzle statements, always scoped by userId
  -> D1
```

## Folders

```text
AGENTS.md, CLAUDE.md     agent entry (CLAUDE.md is one line: @AGENTS.md)
pages/                   Vue pages + .server.ts loaders and actions (thin)
routes/api/              API handlers (thin)
middleware/              01.request.ts, 02.session-limit.ts
db/schema.ts             barrel that re-exports db/schema/<feature>.ts
db/migrations/           generated SQL, read by hand before commit
auth.ts                  Better Auth settings (idle limit)
src/
  server/
    features/<f>/        index.ts, <f>.service.ts, <f>.repository.ts, <f>.errors.ts, <f>.types.ts
    auth/                policies.ts (the one list), require-actor.ts
    http/                app-error.ts, errors.ts, request-id.ts, logger.ts
    db/batch.ts          runBatch and guardRows
  app/
    features/<f>/        components and composables, index.ts as the only door
    components/          shared UI only
    lib/api-error.ts     reads any failed API call
  shared/contracts/      input schemas used by both sides
tests/                   tests that need a built app (createTestApp)
docs/                    these docs
```

Imports between folders use the subpath aliases in `package.json` (`imports`), as Void recommends:

| Alias                  | Points to                                                   |
| ---------------------- | ----------------------------------------------------------- |
| `#server/features/<f>` | `src/server/features/<f>/index.ts`, the feature's only door |
| `#server/<path>`       | `src/server/<path>.ts`                                      |
| `#shared/<path>`       | `src/shared/<path>.ts`                                      |
| `#app/<path>`          | `src/app/<path>.ts`                                         |

`#server/features/notes/notes.service` does not resolve, so the door rule fails `vp check`. Inside a feature, use relative imports.

Why `src/`: Void finds the resources an app needs (D1, KV, R2, auth) by scanning `routes/`, `middleware/`, `pages/`, `queues/`, `crons/`, `email/` and `src/`. It does not follow imports. Repositories are the only files that import `void/db`, so they must sit in a scanned folder.

Keep tests out of `pages/` and `routes/`. Void would treat them as routes.

## Layers

| Layer      | Lives in                                    | May import                                                                                                    |
| ---------- | ------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| Route      | `routes/api/**.ts`, `pages/**.server.ts`    | `void`, `void/auth`, a feature's door (`#server/features/<f>`), `#server/auth/index`, `#shared/contracts/<f>` |
| Service    | `src/server/features/<f>/<f>.service.ts`    | its repository, other features' `index.ts`, `src/server/{http,db,auth}`                                       |
| Repository | `src/server/features/<f>/<f>.repository.ts` | `void/db`, `@schema`                                                                                          |
| Database   | `db/schema/<f>.ts`, `db/migrations/`        | nothing                                                                                                       |

Checked by the Oxlint rule in `vite.config.ts` (only repositories and `src/server/db/` import `void/db`) and by `tests/kit/architecture.test.ts`.

## One edit, end to end

1. `PATCH /api/notes/:id` validates `{ title, expectedRevision }` with `withValidator`.
2. The handler calls `requireActor({ context: c, policy: "note.update" })` and passes `actor` to `updateNote`.
3. The service runs `[update where id and userId and revision, guardRows(1), audit insert]` in one `runBatch`.
4. Guard fails: read again. No row is 404, a row is 409 with `currentRevision`.
5. The service returns named fields. Typed fetch gives the client exactly that type.
