# 0005. Every edit sends expectedRevision; stale edits get 409

Status: accepted (starter kit)

## Context

Two tabs or two people can edit the same row. Last-write-wins loses work without anyone seeing it.

## Decision

Editable rows have `revision`. Every edit and delete sends `expectedRevision`. The write filters on it and bumps it. No row changed: read again; no row is 404, a row is 409 `REVISION_CONFLICT` with `currentRevision`. The field name is `expectedRevision`.

## Alternatives

- `updated_at` timestamps: clocks and same-millisecond writes make them unsafe.
- Last-write-wins: forbidden.

## Consequences

- Screens keep the user's input on 409 and offer reload.
