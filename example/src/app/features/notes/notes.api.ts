import { fetch } from "void/client";

// Calls to the notes API. Types come from the route handlers through typed fetch; none are written by hand.

export interface LoadNotesInput {
  cursor?: string | undefined;
}

export function loadNotes(input: LoadNotesInput) {
  const { cursor } = input;
  return fetch("/api/notes", { query: cursor ? { cursor } : {} });
}

export interface CreateNoteInput {
  title: string;
  body: string;
}

export function createNote(input: CreateNoteInput) {
  const { title, body } = input;
  return fetch("/api/notes", { method: "POST", body: { title, body } });
}

export interface SaveNoteInput {
  id: string;
  expectedRevision: number;
  title: string;
  body: string;
}

export function saveNote(input: SaveNoteInput) {
  const { id, expectedRevision, title, body } = input;
  return fetch("/api/notes/[id]", {
    method: "PATCH",
    params: { id },
    body: { expectedRevision, title, body },
  });
}

export interface RemoveNoteInput {
  id: string;
  expectedRevision: number;
}

export function removeNote(input: RemoveNoteInput) {
  const { id, expectedRevision } = input;
  return fetch("/api/notes/[id]", { method: "DELETE", params: { id }, body: { expectedRevision } });
}

export type NotePage = Awaited<ReturnType<typeof loadNotes>>;
export type NoteItem = NotePage["items"][number];
