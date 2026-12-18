import { createNoteInput, listNotesQuery } from "#shared/contracts/notes";
import { createNote, listNotes } from "#server/features/notes";
import { requireActor } from "#server/auth/index";
import { defineHandler } from "void";

export const GET = defineHandler.withValidator({ query: listNotesQuery })(async (c, { query }) => {
  const actor = requireActor({ context: c, policy: "note.read" });
  return listNotes({ actor, cursor: query.cursor, limit: query.limit });
});

export const POST = defineHandler.withValidator({ body: createNoteInput })(async (c, { body }) => {
  const actor = requireActor({ context: c, policy: "note.create" });
  const note = await createNote({ actor, title: body.title, body: body.body });
  return c.json(note, 201);
});
