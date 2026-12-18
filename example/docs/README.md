# Docs

Started from the starter kit v0.1.0 on 2026-12-18, app type **fullstack**, Void 1.18.1.

Each doc has one job. Agents read the routing table in the root `AGENTS.md` and open only what a task needs. People can use the same docs as checklists.

## What is here

| Doc                         | Job                                                                      |
| --------------------------- | ------------------------------------------------------------------------ |
| `current-state.md`          | What is built, what is next, what waits, known gaps. Edited in place.    |
| `open-questions.md`         | Questions only a person can answer. Agents add here instead of guessing. |
| `architecture.md`           | Layers, who owns what, how they map onto Void.                           |
| `void.md`                   | Pinned Void version and which Void doc to read for which job.            |
| `runbook.md`                | Deploy, roll back, secrets, restore.                                     |
| `standards/api.md`          | Error format, status codes, revisions and 409, lists.                    |
| `standards/security.md`     | Auth, actor, policies, userId scoping, secrets.                          |
| `standards/data.md`         | Schema, constraints, delete rules, migrations, batch guards.             |
| `standards/frontend.md`     | Screen states, data loading, forms, edits with revisions.                |
| `standards/testing.md`      | Required tests per layer.                                                |
| `standards/review.md`       | Review checklist.                                                        |
| `guides/start-a-feature.md` | How to start a feature: small, large, or one with no docs.               |
| `features/`                 | One spec per feature. Copy `_template.md` or `_template-lite.md`.        |
| `decisions/`                | One short file per decision. `decisions/README.md` lists titles.         |

## Minimum set

For a small frontend-only project where another team owns the API, keep only: the root `AGENTS.md`, the two feature templates, the guide, `standards/frontend.md`. Add a doc only when an agent makes the same mistake twice.

## Rules for the docs themselves

- Root `AGENTS.md` stays near 4 KB (test limit 5 KB). It links; it never repeats a rule from a doc.
- `current-state.md` stays under 12 KB and is edited in place. No history.
- One decision per file, 1 to 2 KB. Amend or supersede with a new file; never rewrite an old one.
- A change that changes behaviour updates the feature spec in the same change.
- Add a rule only after the same mistake happens twice. Delete a rule the code already follows everywhere.
- Never copy Void's docs. Point into `node_modules/void/docs/`.
