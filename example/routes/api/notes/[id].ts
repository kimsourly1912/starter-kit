import { deleteNoteInput, noteIdParams, updateNoteInput } from "#shared/contracts/notes";
import { deleteNote, getNote, updateNote } from "#server/features/notes";
import { requireActor } from "#server/auth/index";
import { defineHandler } from "void";

export const GET = defineHandler.withValidator({ params: noteIdParams })(async (c, { params }) => {
  const actor = requireActor({ context: c, policy: "note.read" });
  return getNote({ actor, noteId: params.id });
});

export const PATCH = defineHandler.withValidator({ params: noteIdParams, body: updateNoteInput })(
  async (c, { params, body }) => {
    const actor = requireActor({ context: c, policy: "note.update" });
    return updateNote({
      actor,
      noteId: params.id,
      expectedRevision: body.expectedRevision,
      title: body.title,
      body: body.body,
    });
  },
);

export const DELETE = defineHandler.withValidator({ params: noteIdParams, body: deleteNoteInput })(
  async (c, { params, body }) => {
    const actor = requireActor({ context: c, policy: "note.delete" });
    return deleteNote({ actor, noteId: params.id, expectedRevision: body.expectedRevision });
  },
);
