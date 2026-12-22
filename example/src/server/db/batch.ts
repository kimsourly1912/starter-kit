import { db, sql } from "void/db";
import type { BatchItem } from "void/db";

// One db.batch per use case. D1 has no interactive transactions, so a guard checks the row count
// of the statement just before it, inside the batch. A wrong count aborts and rolls back the whole
// batch. Needs the batch_guard view and trigger (migration from the kit's snippets/batch-guard.sql).
//
// Services build the list from repository statements and guards, then call runBatch:
//   const [updated] = await runBatch({ statements: [updateStatement, guardRows({ expectRows: 1 }), auditStatement] });

type Statement = BatchItem<"sqlite">;

export interface GuardRowsInput {
  expectRows: number;
}

export function guardRows(input: GuardRowsInput) {
  const { expectRows } = input;
  // Written in as a checked whole number: drizzle-orm 0.45's D1 batch crashes on raw SQL with parameters.
  if (!Number.isSafeInteger(expectRows) || expectRows < 0) {
    throw new Error("expectRows must be a whole number of 0 or more");
  }
  return db.run(
    sql.raw(
      `INSERT INTO batch_guard (name, expected, actual) VALUES ('guard', ${expectRows}, changes())`,
    ),
  );
}

export interface RunBatchInput<T extends Readonly<[Statement, ...Array<Statement>]>> {
  statements: T;
}

// Results come back typed, one per statement, in order.
export function runBatch<T extends Readonly<[Statement, ...Array<Statement>]>>(
  input: RunBatchInput<T>,
) {
  const { statements } = input;
  return db.batch(statements);
}

// True when a guard aborted the batch. The service then reads again to decide 404 or 409.
export function isGuardFailure(error: unknown): boolean {
  if (!(error instanceof Error)) {
    return false;
  }
  if (error.message.includes("BATCH_GUARD_FAILED")) {
    return true;
  }
  return isGuardFailure(error.cause);
}
