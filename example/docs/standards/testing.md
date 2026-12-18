# Testing standard

A guard is proven only when removing it makes a test fail. Write the test, break the guard on purpose, see red, put it back.

## Tools

- `vp test` runs tests (Vitest through Vite+). Import from `vite-plus/test`.
- `createTestApp()` from `void/testing` runs the built app: real routes, middleware, auth and local D1. `app.reset()` puts the database back to just after migrations.
- `createTestEnv()` runs server code without HTTP. Call code inside `t.run(() => ...)`.
- Tests live in `tests/`, never in `pages/` or `routes/`.

## Required tests per feature

| Layer    | Test                                                                                |
| -------- | ----------------------------------------------------------------------------------- |
| Route    | Signed out gets 401. A bad body gets 400. The happy path returns named fields only. |
| Policy   | The policy name exists. A denied actor gets 403 (when a policy can deny).           |
| Scoping  | User B can't read, edit or delete user A's row: 404.                                |
| Revision | A stale `expectedRevision` gets 409 and changes nothing.                            |
| Batch    | When a guard fails, nothing in the batch is written.                                |
| Rules    | Each rule in `<f>.rules.ts` with plain unit tests.                                  |

Sign up a test user through `/api/auth/sign-up/email` and reuse its cookie. The example app's `tests/notes.test.ts` shows each row of this table.

## Frontend

- Pages render on the server in `createTestApp`: fetch the page and check the HTML for the key text.
- Put logic in composables or plain functions and unit test those. Test what a person sees, not component internals.

## Kit tests

- `tests/kit/docs-size.test.ts`: always-loaded docs stay under their size limits.
- `tests/kit/architecture.test.ts`: layer and import rules.
