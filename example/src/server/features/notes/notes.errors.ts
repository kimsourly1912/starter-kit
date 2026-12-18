import { notFoundError, revisionConflictError } from "#server/http/errors";

export function noteNotFoundError() {
  return notFoundError({ resource: "Note" });
}

export interface NoteConflictInput {
  currentRevision: number;
}

export function noteConflictError(input: NoteConflictInput) {
  const { currentRevision } = input;
  return revisionConflictError({ resource: "Note", currentRevision });
}
