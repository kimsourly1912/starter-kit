import { noteEvents, notes } from "@schema";
import { and, db, desc, eq, lt, or } from "void/db";
import type { NoteCursor } from "./notes.rules";
import type { NoteAction } from "./notes.types";

// Every function is scoped by userId. Reads and writes return the query; awaiting it runs it,
// and the service can also put it in one runBatch.

const noteColumns = {
  id: notes.id,
  title: notes.title,
  body: notes.body,
  revision: notes.revision,
  createdAt: notes.createdAt,
  updatedAt: notes.updatedAt,
};

export interface ListNotesQueryInput {
  userId: string;
  cursor: NoteCursor | null;
  limit: number;
}

// Newest first. The cursor is the last row of the previous page.
export function listNotesQuery(input: ListNotesQueryInput) {
  const { userId, cursor, limit } = input;
  const after = cursor
    ? or(
        lt(notes.createdAt, cursor.createdAt),
        and(eq(notes.createdAt, cursor.createdAt), lt(notes.id, cursor.id)),
      )
    : undefined;
  return db
    .select(noteColumns)
    .from(notes)
    .where(and(eq(notes.userId, userId), after))
    .orderBy(desc(notes.createdAt), desc(notes.id))
    .limit(limit);
}

export interface NoteKey {
  userId: string;
  noteId: string;
}

export function selectNoteQuery(input: NoteKey) {
  const { userId, noteId } = input;
  return db
    .select(noteColumns)
    .from(notes)
    .where(and(eq(notes.userId, userId), eq(notes.id, noteId)))
    .limit(1);
}

export interface InsertNoteInput extends NoteKey {
  title: string;
  body: string;
}

export function insertNoteStatement(input: InsertNoteInput) {
  const { userId, noteId, title, body } = input;
  return db.insert(notes).values({ id: noteId, userId, title, body });
}

export interface UpdateNoteInput extends NoteKey {
  expectedRevision: number;
  changes: { title?: string | undefined; body?: string | undefined };
}

// Changes nothing when the revision is stale. The service guards the row count.
export function updateNoteStatement(input: UpdateNoteInput) {
  const { userId, noteId, expectedRevision, changes } = input;
  const set: { title?: string; body?: string; revision: number } = {
    revision: expectedRevision + 1,
  };
  if (changes.title !== undefined) {
    set.title = changes.title;
  }
  if (changes.body !== undefined) {
    set.body = changes.body;
  }
  return db
    .update(notes)
    .set(set)
    .where(
      and(eq(notes.userId, userId), eq(notes.id, noteId), eq(notes.revision, expectedRevision)),
    );
}

export interface DeleteNoteInput extends NoteKey {
  expectedRevision: number;
}

export function deleteNoteStatement(input: DeleteNoteInput) {
  const { userId, noteId, expectedRevision } = input;
  return db
    .delete(notes)
    .where(
      and(eq(notes.userId, userId), eq(notes.id, noteId), eq(notes.revision, expectedRevision)),
    );
}

export interface InsertNoteEventInput extends NoteKey {
  action: NoteAction;
  revision: number;
}

export function insertNoteEventStatement(input: InsertNoteEventInput) {
  const { userId, noteId, action, revision } = input;
  return db.insert(noteEvents).values({ userId, noteId, action, revision });
}

export function countNoteEventsQuery(input: NoteKey) {
  const { userId, noteId } = input;
  return db.$count(noteEvents, and(eq(noteEvents.userId, userId), eq(noteEvents.noteId, noteId)));
}
