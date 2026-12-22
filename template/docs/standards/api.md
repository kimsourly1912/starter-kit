# API standard

<!-- only:fullstack,backend -->
## Error format

Every API error has one shape:

```json
{ "error": { "code": "NOT_FOUND", "message": "Note not found", "details": null, "requestId": "8a1b2c3d4e5f6789-SJC" } }
```

- `code`: stable, UPPER_SNAKE, for code to check. `message`: safe to show a person.
- `details`: extra data for the client, or `null`. Never stack traces, SQL or internal names.
- `requestId`: the request's `cf-ray` on Cloudflare, the same id Void shows on its error pages and logs.
- Build errors with `createAppError({ code, status, message, details })` (`src/server/http/app-error.ts`). It returns a plain `Error` with `getResponse()`, which Void sends as the response.
- Shared errors live in `src/server/http/errors.ts`. Feature errors live in `<feature>.errors.ts`.
- An unknown error on `/api` becomes `{ error: { code: "INTERNAL", ... } }` with status 500 (`middleware/01.request.ts`).

**The one exception:** input validation with `defineHandler.withValidator` returns Void's own 400 shape, `{ "error": "Validation failed", "issues": [...] }`. Keep it: it keeps typed fetch and `useForm` field errors. `readApiError` on the client reads both shapes.

## Status codes

| Status | Code | When |
| --- | --- | --- |
| 400 | (Void's shape) | Input fails the schema |
| 401 | `UNAUTHORIZED`, `SESSION_EXPIRED` | Signed out, or the session passed its absolute limit |
| 403 | `FORBIDDEN` | Signed in, but the policy says no |
| 404 | `NOT_FOUND` | Missing, or owned by someone else (never 403 for that) |
| 409 | `REVISION_CONFLICT` and feature codes | Stale `expectedRevision`, or a state the action can't run from |
| 422 | feature codes | Input is valid but breaks a business rule |
| 500 | `INTERNAL` | Anything unexpected, including an unknown policy |

## Revisions and 409

- Every editable row has `revision integer not null default 1`.
- Every edit and delete sends `expectedRevision`. The update filters on it and sets `revision = expectedRevision + 1`.
- No row changed: read again. No row is 404. A row is 409 `REVISION_CONFLICT` with `details.currentRevision`.
- Silent last-write-wins is never allowed.

## Responses

- Return named fields from services, never a whole row. Typed fetch takes the response type from the handler, so extra columns would reach the client.
- Lists return `{ items, nextCursor }`. Page with a cursor on a stable order (for example `createdAt, id`), and cap `limit` (default 20, max 100).
- Dates go out as ISO strings.
<!-- /only -->
<!-- only:frontend -->
## Reading API errors

- Read every failed call into one shape (code, message, request id, field errors). In a Void app, use `readApiError({ error })` from `src/app/lib/api-error.ts`.
- Show `message` to the user. Show the request id with any unexpected error, so they can report it.
- Never parse error text to decide what to do. Use the status and `code`.

## Sending edits

- Every edit sends the `expectedRevision` the screen loaded.
- On 409, keep the user's input, say the item changed, and offer to reload. Never resend blindly.
<!-- /only -->
