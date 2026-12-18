# Notes (lite)

Status: built
Owner: starter kit · Last updated: 2026-12-18

## Goal

A signed-in person keeps short private notes. The feature shows each kit pattern once.

## Behaviour

- A person sees only their own notes, newest first, 20 at a time, with "Load more".
- A person adds a note with a title (1 to 200 characters) and an optional body.
- A person edits or deletes a note. Each edit sends the revision they saw.
- Someone else's note answers 404, as if it did not exist.
- A stale edit answers 409. The screen keeps the person's text and offers a reload.
- Every change writes a history row in `note_events` in the same batch as the change.

## Where

- API: `routes/api/notes/index.ts` (GET list, POST), `routes/api/notes/[id].ts` (GET, PATCH, DELETE)
- Page: `pages/index.vue` with `pages/index.server.ts`
- Feature folders: `src/server/features/notes/`, `src/app/features/notes/`
- Input schemas: `src/shared/contracts/notes.ts`
- Tables: `db/schema/notes.ts`
- Policies: `note.read`, `note.create`, `note.update`, `note.delete`

## Done when

- [x] Each behaviour above works through the API.
- [x] Tests: `tests/notes.test.ts`, `tests/pages.test.ts`.

## Open questions

- None.
