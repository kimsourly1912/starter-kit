import { afterAll, beforeAll, expect, it } from "vite-plus/test";
import { createTestApp } from "void/testing";
import type { TestApp } from "void/testing";
import { signUp } from "./helpers/auth";
import { appErrorBody, testDatabase } from "./helpers/http";

// Own file and own app: this test breaks the database on purpose.
let app: TestApp;
beforeAll(async () => {
  app = await createTestApp();
});
afterAll(() => app.dispose());

it("turns an unexpected failure on /api into the kit's JSON error", async () => {
  const cookie = await signUp({ app, email: "boom@example.com" });
  await testDatabase({ app }).prepare("DROP TABLE notes").run();

  const response = await app.fetch("/api/notes", { headers: { cookie } });
  const text = await response.text();
  expect(response.status, text).toBe(500);
  expect(response.headers.get("content-type")).toContain("application/json");
  const body = appErrorBody.parse(JSON.parse(text));
  expect(body.error.code).toBe("INTERNAL");
  // No SQL or table names reach the client.
  expect(text).not.toContain("notes");
});
