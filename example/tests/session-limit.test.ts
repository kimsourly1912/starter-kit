import { afterAll, beforeAll, expect, it } from "vite-plus/test";
import { createTestApp } from "void/testing";
import type { TestApp } from "void/testing";
import { z } from "zod";
import { signUp } from "./helpers/auth";
import { appErrorBody, countRows, readBody, testDatabase } from "./helpers/http";

let app: TestApp;
beforeAll(async () => {
  app = await createTestApp();
});
afterAll(() => app.dispose());

const columnList = z.array(z.object({ name: z.string(), type: z.string() }));

it("revokes a session older than 30 days and answers 401", async () => {
  const cookie = await signUp({ app, email: "old@example.com" });
  const fresh = await app.fetch("/api/notes", { headers: { cookie } });
  expect(fresh.status).toBe(200);

  const database = testDatabase({ app });
  const columns = columnList.parse(
    (await database.prepare("PRAGMA table_info(session)").all()).results,
  );
  const createdAt = columns.find((column) => column.name === "createdAt");
  const old = Date.now() - 31 * 24 * 60 * 60 * 1000;
  const value = createdAt?.type.toUpperCase().includes("INT") ? old : new Date(old).toISOString();
  await database.prepare('UPDATE session SET "createdAt" = ?').bind(value).run();

  const stale = await app.fetch("/api/notes", { headers: { cookie } });
  expect(stale.status).toBe(401);
  const body = await readBody({ response: stale, schema: appErrorBody });
  expect(body.error.code).toBe("SESSION_EXPIRED");
  expect(await countRows({ app, query: "SELECT count(*) AS n FROM session" })).toBe(0);
});
