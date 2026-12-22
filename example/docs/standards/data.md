# Data standard

## Schema

- One file per feature: `db/schema/<feature>.ts`. `db/schema.ts` re-exports them all.
- Every user-owned table has `user_id text not null` with a foreign key to `userTable.id` (from `@auth-schema`).
- Every editable table has `revision integer not null default 1`, `created_at` and `updated_at`.
- Set `updated_at` with a `sqliteTrigger`, not in each repository. Revision checks stay in the repository, because they decide the 409.
- Ids: `text` primary keys made with `crypto.randomUUID()` in the repository.
- Store time as ISO text in UTC (`datetime('now')` or `new Date().toISOString()`).

## Constraints are the last line

App checks give good messages. The database keeps the data true. Use both.

- `not null` unless "missing" is a real state.
- `unique` for every rule like "one per user" (an index on `(user_id, slug)`).
- Index every column you filter or sort on, starting with `user_id`.
- Foreign keys for every relation.

## Delete rules

For each relation, decide and write in the feature spec:

| When the parent is deleted                              | Use                                                  |
| ------------------------------------------------------- | ---------------------------------------------------- |
| The child means nothing alone (a note's tags)           | `onDelete: "cascade"`                                |
| The child must block the delete (an invoice's customer) | `onDelete: "restrict"`; the API answers 409          |
| The child stays, unlinked (an audit row)                | no foreign key, or `"set null"` on a nullable column |

A user's own data cascades from `user`, so deleting an account removes it.

## Migrations

- Change the schema, then `void db generate`. Read every line of the SQL before you commit.
- Hand-written SQL (views, guards, data fixes): `void gen migration <name>`.
- Migrations must work with the code that is live now: add first, drop later. Rename = add new, copy, switch code, drop old in a later deploy.
- Never edit a migration that ran anywhere outside your machine.
- Never `void db push` outside a throwaway prototype.

## One batch per use case

D1 has no interactive transactions. Everything one use case writes goes in one `runBatch({ statements })`, with `guardRows({ expectRows })` after any statement whose row count decides if the rest may run. A wrong count aborts and rolls back the whole batch. The `batch_guard` view and trigger come from the kit's first migration.

## Seed data

`db/seed.ts` with `defineSeed`, run by `void db seed`. Fake data only.
