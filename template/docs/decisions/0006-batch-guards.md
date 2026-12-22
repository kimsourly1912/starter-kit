# 0006. One db.batch per use case with row-count guards

Status: accepted (starter kit)

## Context

D1 has no interactive transactions. A batch runs all its statements as one unit, but can't branch on a result.

## Decision

All writes of one use case go in one `runBatch({ statements })`. After a statement whose row count decides if the rest may run, add `guardRows({ expectRows })`. The guard inserts into the `batch_guard` view; its trigger aborts on a wrong count and the whole batch rolls back. The service then reads again to choose 404 or 409.

## Alternatives

- Read, then write in separate calls: races between them.
- Durable Objects for every write: heavy for normal CRUD.

## Consequences

- The `batch_guard` migration must exist (added by the kit's apply script).
- Guard counts are written into the SQL as checked integers (drizzle-orm 0.45's D1 batch fails on raw SQL with parameters).
