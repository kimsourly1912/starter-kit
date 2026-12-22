import { notes } from "@schema";
import { createInsertSchema } from "void/drizzle-zod";
import { z } from "zod";

// Input schemas for the notes API. Built from the table, then cut down with .pick() to what a
// client may send. userId and revision are never client fields; expectedRevision is its own field.
// The client gets request and response types from typed fetch, so it does not import this file.

const noteFields = createInsertSchema(notes, {
  title: (schema) => schema.trim().min(1).max(200),
  body: (schema) => schema.max(10_000),
}).pick({ title: true, body: true });

const expectedRevision = z.number().int().min(1);

export const noteIdParams = z.object({ id: z.string().min(1).max(64) });

export const listNotesQuery = z.object({
  cursor: z.string().max(200).optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
});

export const createNoteInput = noteFields;

export const updateNoteInput = noteFields
  .partial()
  .extend({ expectedRevision })
  .refine((input) => input.title !== undefined || input.body !== undefined, {
    message: "Send a title or a body to change",
  });

export const deleteNoteInput = z.object({ expectedRevision });
