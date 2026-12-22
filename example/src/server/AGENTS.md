# Backend rules (src/server)

These load when you work in `src/server/`. Copy patterns from the kit's example app (`features/notes`).

## A feature folder

`src/server/features/<feature>/`:

| File                | Job                                                              | May import                                                              |
| ------------------- | ---------------------------------------------------------------- | ----------------------------------------------------------------------- |
| `index.ts`          | The only door. Exports service functions and public types.       | its own files                                                           |
| `<f>.service.ts`    | Business rules, revision checks, one `runBatch` per use case.    | its repository, other features' `index.ts`, `src/server/{http,db,auth}` |
| `<f>.repository.ts` | Drizzle through `void/db`. Reads run. Writes return statements.  | `void/db`, `@schema`                                                    |
| `<f>.errors.ts`     | Feature errors built with `createAppError`.                      | `src/server/http`                                                       |
| `<f>.types.ts`      | Types shared by the feature's files.                             | nothing at runtime                                                      |
| `<f>.rules.ts`      | Pure rules with no database, easy to test. Add only when needed. | nothing at runtime                                                      |

Routes (`routes/api/**`) and page loaders (`pages/**.server.ts`) stay thin: validate input, `requireActor`, call one service function, return its result.

## Repository rules

- Every function takes an options object with `userId` (required) for user data.
- Every `where` on user data includes `eq(table.userId, userId)`.
- Edits filter on `revision = expectedRevision` and set `revision = expectedRevision + 1`.
- Return named columns with `.returning({ ... })` or `select({ ... })`. Never `select()` with no fields for data that leaves the server.
- Write functions return the statement. The service runs it.

## Service rules

- Writes for one use case run in one `runBatch({ statements })`, with `guardRows({ expectRows })` after each statement whose row count matters.
- When a guard fails (`isGuardFailure`), read again: no row means 404, a row means 409 with the current revision.
- 404 also covers "belongs to someone else". Never 403 for another user's row.
- Throw errors from `<f>.errors.ts` or `src/server/http/errors.ts`. Never return error objects.
- Log with `getLogger()`. Never log secrets, tokens or whole bodies.

## Inputs

- Build input schemas in `src/shared/contracts/` from `createInsertSchema` (`void/drizzle-zod`), then `.pick()` only what a client may send. Never `userId` or `revision` as a field the client sets; `expectedRevision` is its own field.

## Generators

- `void gen model`: use it for the table file only. Delete the routes it writes; they skip `userId` and revision.
- `void gen route`, `void gen migration`, `void gen middleware`: fine to use.
- Never `void db push` outside a throwaway prototype.
