import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vite-plus/test";
import { createTestApp } from "void/testing";
import type { TestApp } from "void/testing";
import { z } from "zod";
import { jsonRequest, signUp } from "./helpers/auth";
import { appErrorBody, countRows, readBody, validationErrorBody } from "./helpers/http";

const noteBody = z.strictObject({
  id: z.string(),
  title: z.string(),
  body: z.string(),
  revision: z.number(),
  createdAt: z.iso.datetime(),
  updatedAt: z.iso.datetime(),
});
const notePage = z.object({ items: z.array(noteBody), nextCursor: z.string().nullable() });
const conflictDetails = z.object({ currentRevision: z.number() });

let app: TestApp;
let ada: string;
let bob: string;

beforeAll(async () => {
  app = await createTestApp();
});
beforeEach(async () => {
  await app.reset();
  ada = await signUp({ app, email: "ada@example.com" });
  bob = await signUp({ app, email: "bob@example.com" });
});
afterAll(() => app.dispose());

interface CreateInput {
  cookie: string;
  title: string;
}

async function create(input: CreateInput) {
  const { cookie, title } = input;
  const response = await app.fetch(
    "/api/notes",
    jsonRequest({ cookie, method: "POST", body: { title, body: "hello" } }),
  );
  expect(response.status).toBe(201);
  return readBody({ response, schema: noteBody });
}

interface EditInput {
  cookie: string;
  id: string;
  method: "PATCH" | "DELETE";
  body: Record<string, string | number>;
}

function edit(input: EditInput) {
  const { cookie, id, method, body } = input;
  return app.fetch(`/api/notes/${id}`, jsonRequest({ cookie, method, body }));
}

function countEvents(noteId: string) {
  return countRows({
    app,
    query: "SELECT count(*) AS n FROM note_events WHERE note_id = ?",
    values: [noteId],
  });
}

describe("notes API", () => {
  it("answers 401 in the kit error format when signed out", async () => {
    const response = await app.fetch("/api/notes");
    expect(response.status).toBe(401);
    const body = await readBody({ response, schema: appErrorBody });
    expect(body.error.code).toBe("UNAUTHORIZED");
  });

  it("returns Void's 400 validation shape for bad input", async () => {
    const response = await app.fetch(
      "/api/notes",
      jsonRequest({ cookie: ada, method: "POST", body: { title: "   " } }),
    );
    expect(response.status).toBe(400);
    const body = await readBody({ response, schema: validationErrorBody });
    expect(body.issues[0]?.slot).toBe("body");
  });

  it("creates a note and returns named fields only", async () => {
    // strictObject fails on any extra field, such as userId.
    const note = await create({ cookie: ada, title: "First" });
    expect(note.revision).toBe(1);
    expect(await countEvents(note.id)).toBe(1);
  });

  it("hides another user's note with 404, never 403", async () => {
    const note = await create({ cookie: ada, title: "Private" });
    const read = await app.fetch(`/api/notes/${note.id}`, { headers: { cookie: bob } });
    expect(read.status).toBe(404);
    const changed = await edit({
      cookie: bob,
      id: note.id,
      method: "PATCH",
      body: { expectedRevision: 1, title: "Mine" },
    });
    expect(changed.status).toBe(404);
    const list = await app.fetch("/api/notes", { headers: { cookie: bob } });
    expect((await readBody({ response: list, schema: notePage })).items).toEqual([]);
  });

  it("updates with the right revision and bumps it", async () => {
    const note = await create({ cookie: ada, title: "Draft" });
    const response = await edit({
      cookie: ada,
      id: note.id,
      method: "PATCH",
      body: { expectedRevision: 1, title: "Final" },
    });
    expect(response.status).toBe(200);
    const saved = await readBody({ response, schema: noteBody });
    expect(saved.title).toBe("Final");
    expect(saved.revision).toBe(2);
    expect(await countEvents(note.id)).toBe(2);
  });

  it("answers 409 for a stale revision and writes nothing", async () => {
    const note = await create({ cookie: ada, title: "Draft" });
    await edit({
      cookie: ada,
      id: note.id,
      method: "PATCH",
      body: { expectedRevision: 1, title: "One" },
    });
    const stale = await edit({
      cookie: ada,
      id: note.id,
      method: "PATCH",
      body: { expectedRevision: 1, title: "Two" },
    });
    expect(stale.status).toBe(409);
    const body = await readBody({ response: stale, schema: appErrorBody });
    expect(body.error.code).toBe("REVISION_CONFLICT");
    expect(conflictDetails.parse(body.error.details).currentRevision).toBe(2);

    const read = await app.fetch(`/api/notes/${note.id}`, { headers: { cookie: ada } });
    expect((await readBody({ response: read, schema: noteBody })).title).toBe("One");
    // The history row in the same batch was rolled back with the failed edit.
    expect(await countEvents(note.id)).toBe(2);
  });

  it("deletes with the right revision, and answers 409 with a stale one", async () => {
    const note = await create({ cookie: ada, title: "Bye" });
    const stale = await edit({
      cookie: ada,
      id: note.id,
      method: "DELETE",
      body: { expectedRevision: 5 },
    });
    expect(stale.status).toBe(409);
    const removed = await edit({
      cookie: ada,
      id: note.id,
      method: "DELETE",
      body: { expectedRevision: 1 },
    });
    expect(removed.status).toBe(200);
    const read = await app.fetch(`/api/notes/${note.id}`, { headers: { cookie: ada } });
    expect(read.status).toBe(404);
    expect(await countEvents(note.id)).toBe(2);
  });

  it("pages the list with a cursor, newest first", async () => {
    for (const title of ["a", "b", "c"]) {
      await create({ cookie: ada, title });
    }
    const firstResponse = await app.fetch("/api/notes?limit=2", { headers: { cookie: ada } });
    const first = await readBody({ response: firstResponse, schema: notePage });
    expect(first.items.map((note) => note.title)).toEqual(["c", "b"]);
    expect(first.nextCursor).not.toBeNull();

    const cursor = encodeURIComponent(first.nextCursor ?? "");
    const secondResponse = await app.fetch(`/api/notes?limit=2&cursor=${cursor}`, {
      headers: { cookie: ada },
    });
    const second = await readBody({ response: secondResponse, schema: notePage });
    expect(second.items.map((note) => note.title)).toEqual(["a"]);
    expect(second.nextCursor).toBeNull();
  });
});
