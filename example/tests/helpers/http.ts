import type { TestApp } from "void/testing";
import { z } from "zod";

// Typed reads for tests: parse response bodies instead of trusting `any`.

export const appErrorBody = z.object({
  error: z.object({
    code: z.string(),
    message: z.string(),
    details: z.unknown(),
    requestId: z.string(),
  }),
});

export const validationErrorBody = z.object({
  error: z.literal("Validation failed"),
  issues: z.array(
    z.object({
      slot: z.string(),
      issues: z.array(z.object({ message: z.string(), path: z.string().optional() })),
    }),
  ),
});

export interface ReadBodyInput<T extends z.ZodType> {
  response: Response;
  schema: T;
}

export async function readBody<T extends z.ZodType>(input: ReadBodyInput<T>): Promise<z.infer<T>> {
  const { response, schema } = input;
  const data: unknown = await response.json();
  return schema.parse(data);
}

interface D1Statement {
  run: () => Promise<object>;
  all: () => Promise<{ results: Array<object> }>;
  first: () => Promise<object | null>;
}

export interface D1Like {
  prepare: (query: string) => D1Statement & {
    bind: (...values: Array<string | number | null>) => D1Statement;
  };
}

function isD1Like(value: unknown): value is D1Like {
  return typeof value === "object" && value !== null && "prepare" in value;
}

export interface TestDatabaseInput {
  app: TestApp;
}

// The app's local D1, for setting up or checking rows a test can't reach through the API.
export function testDatabase(input: TestDatabaseInput): D1Like {
  const { app } = input;
  const database = app.env.DB;
  if (!isD1Like(database)) {
    throw new Error("The test app has no DB binding");
  }
  return database;
}

const countRow = z.object({ n: z.number() });

export interface CountRowsInput {
  app: TestApp;
  query: string;
  values?: Array<string | number | null>;
}

export async function countRows(input: CountRowsInput): Promise<number> {
  const { app, query, values = [] } = input;
  const row = await testDatabase({ app })
    .prepare(query)
    .bind(...values)
    .first();
  return countRow.parse(row).n;
}
