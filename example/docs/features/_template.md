# <Feature name>

Status: draft | agreed | built | changing
Owner: <name> · Last updated: YYYY-MM-DD
Related: <other specs, decisions>

For a feature that already exists with no docs, label every line **Observed**, **Decided** or **Unknown** (see `guides/start-a-feature.md`, flow C).

## Goal

<Who needs this, what problem it solves, how we know it works. Two to four sentences.>

## Out of scope

- <What this feature will not do, so nobody builds it by accident.>

## Users and access

| Action          | Who may do it                        | Policy name     |
| --------------- | ------------------------------------ | --------------- |
| <create a note> | <any signed-in user, own notes only> | `<note.create>` |

## Behaviour

Every rule is one line a test can check.

1. <Rule.>
2. <Rule.>

### States and transitions

<Only if the item has a status. List the states and the allowed moves. A move not listed is refused with 409.>

| From | To  | Who | Notes |
| ---- | --- | --- | ----- |

## Data

| Table     | Column     | Type            | Rules               |
| --------- | ---------- | --------------- | ------------------- |
| `<notes>` | `id`       | text pk         | uuid                |
|           | `user_id`  | text fk user.id | not null, cascade   |
|           | `revision` | integer         | not null, default 1 |

- Unique rules: <e.g. one slug per user>
- Indexes: <columns you filter or sort on>
- When the parent is deleted: <cascade / restrict (409) / set null>, and why.

## API

| Method and path          | Input                         | Output                    | Errors             |
| ------------------------ | ----------------------------- | ------------------------- | ------------------ |
| `PATCH /api/<items>/:id` | `{ title, expectedRevision }` | `{ id, title, revision }` | 400, 401, 404, 409 |

## Screens

| Screen | Loading | Empty | Error | Success |
| ------ | ------- | ----- | ----- | ------- |

## Errors

| Code                | Status | When       | What the person sees                         |
| ------------------- | ------ | ---------- | -------------------------------------------- |
| `REVISION_CONFLICT` | 409    | Stale edit | "This changed since you opened it." + Reload |

## Tests

- [ ] Signed out: 401.
- [ ] Bad input: 400.
- [ ] Another user's item: 404.
- [ ] Stale revision: 409, nothing written.
- [ ] <Each rule above.>

## Open questions

- <Unknown. Also in docs/open-questions.md.>

## Change requests

<Added by flow C when the feature changes. Newest first.>
