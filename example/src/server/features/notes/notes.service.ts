import type { Actor } from "#server/auth/index";
import { guardRows, isGuardFailure, runBatch } from "#server/db/batch";
import { noteConflictError, noteNotFoundError } from "./notes.errors";
import {
  deleteNoteStatement,
  insertNoteEventStatement,
  insertNoteStatement,
  listNotesQuery,
  selectNoteQuery,
  updateNoteStatement,
} from "./notes.repository";
import { DEFAULT_PAGE_SIZE, decodeCursor, encodeCursor } from "./notes.rules";
import type { NotePage, NoteView } from "./notes.types";

export interface ListNotesInput {
  actor: Actor;
  cursor?: string | undefined;
  limit?: number | undefined;
}

export async function listNotes(input: ListNotesInput): Promise<NotePage> {
  const { actor, cursor, limit = DEFAULT_PAGE_SIZE } = input;
  const rows = await listNotesQuery({
    userId: actor.userId,
    cursor: cursor ? decodeCursor({ value: cursor }) : null,
    limit: limit + 1,
  });
  const items = rows.slice(0, limit);
  const last = items.at(-1);
  const nextCursor = rows.length > limit && last ? encodeCursor({ cursor: last }) : null;
  return { items, nextCursor };
}

export interface GetNoteInput {
  actor: Actor;
  noteId: string;
}

export async function getNote(input: GetNoteInput): Promise<NoteView> {
  const { actor, noteId } = input;
  const [note] = await selectNoteQuery({ userId: actor.userId, noteId });
  if (!note) {
    throw noteNotFoundError();
  }
  return note;
}

export interface CreateNoteInput {
  actor: Actor;
  title: string;
  body?: string | undefined;
}

export async function createNote(input: CreateNoteInput): Promise<NoteView> {
  const { actor, title, body = "" } = input;
  const key = { userId: actor.userId, noteId: crypto.randomUUID() };
  const [, , rows] = await runBatch({
    statements: [
      insertNoteStatement({ ...key, title, body }),
      insertNoteEventStatement({ ...key, action: "created", revision: 1 }),
      selectNoteQuery(key),
    ],
  });
  const [note] = rows;
  if (!note) {
    throw new Error("Created note was not found");
  }
  return note;
}

export interface UpdateNoteInput {
  actor: Actor;
  noteId: string;
  expectedRevision: number;
  title?: string | undefined;
  body?: string | undefined;
}

// One batch: the edit, a guard that it changed one row, the history row, then the fresh note.
// A stale revision changes no row, the guard aborts, and nothing is written.
export async function updateNote(input: UpdateNoteInput): Promise<NoteView> {
  const { actor, noteId, expectedRevision, title, body } = input;
  const key = { userId: actor.userId, noteId };
  try {
    const [, , , rows] = await runBatch({
      statements: [
        updateNoteStatement({ ...key, expectedRevision, changes: { title, body } }),
        guardRows({ expectRows: 1 }),
        insertNoteEventStatement({ ...key, action: "updated", revision: expectedRevision + 1 }),
        selectNoteQuery(key),
      ],
    });
    const [note] = rows;
    if (!note) {
      throw noteNotFoundError();
    }
    return note;
  } catch (error) {
    return rethrowGuardFailure({ error, key });
  }
}

export interface DeleteNoteInput {
  actor: Actor;
  noteId: string;
  expectedRevision: number;
}

export interface DeletedNote {
  id: string;
  deleted: true;
}

export async function deleteNote(input: DeleteNoteInput): Promise<DeletedNote> {
  const { actor, noteId, expectedRevision } = input;
  const key = { userId: actor.userId, noteId };
  try {
    await runBatch({
      statements: [
        deleteNoteStatement({ ...key, expectedRevision }),
        guardRows({ expectRows: 1 }),
        insertNoteEventStatement({ ...key, action: "deleted", revision: expectedRevision }),
      ],
    });
    return { id: noteId, deleted: true };
  } catch (error) {
    return rethrowGuardFailure({ error, key });
  }
}

interface RethrowGuardFailureInput {
  error: unknown;
  key: { userId: string; noteId: string };
}

// A guard failed: read again. No row is 404 (missing or someone else's), a row is 409.
// Any other error is thrown as it was.
async function rethrowGuardFailure(input: RethrowGuardFailureInput): Promise<never> {
  const { error, key } = input;
  if (!isGuardFailure(error)) {
    throw error;
  }
  const [current] = await selectNoteQuery(key);
  if (!current) {
    throw noteNotFoundError();
  }
  throw noteConflictError({ currentRevision: current.revision });
}
