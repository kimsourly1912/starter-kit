<!--injected-by-void-v1.18.1-->

## Void

- This project uses [Void](https://void.cloud), a full-stack Vite framework for Cloudflare Workers with file-based API routing, server-rendered pages, and typed backend services.
- Use Void's CLI and typed APIs. Before working with Void, read the relevant Markdown docs in `node_modules/void/docs/`; start with `guide/quickstart.md` for setup and `reference/cli.md` for commands.

<!--/injected-by-void-->

<!-- starter-kit v0.1.0 (fullstack). Edit freely below this line; the kit never rewrites it. -->

## Project

- **Name:** example
- **Purpose:** the starter kit's example app. A signed-in person keeps private notes. It shows every kit pattern once.
- **App type:** fullstack. Built with the starter kit v0.1.0 on Void 1.18.1.

## Commands

- `vp dev`: run the app locally.
- `vp check`: format, lint and typecheck. `vp check --fix` fixes format.
- `npm test`: build, then run tests (`vp build && vp test`). `createTestApp` serves the built Worker.
- `void db generate`: write a migration after a schema change. Read the SQL before you commit it.
- `void db migrate`, `void db seed`, `void db status`: local database.
- `void deploy`: deploy. Only a person runs this.

## Rules for every task

1. Read the routing table below before you start. Read only the docs it names for your task.
2. Never guess a business rule. Write the question in `docs/open-questions.md` and ask.
3. When docs and code disagree, say so. Don't pick one.
4. Functional code only: factory functions, plain objects and closures. No classes.
5. A function takes one named options object, destructured in the body. Shared types live in shared files.
6. One-way layers: route or page loader -> service -> repository -> db. Only repositories import `void/db`.
7. Every handler calls `requireActor({ context: c, policy })` first. Policies live in `src/server/auth/policies.ts`. Default deny.
8. Every query on a user's data filters by `userId`. The user id comes from the session, never from the client.
9. Every edit sends `expectedRevision`. A stale edit gets 409. No silent last-write-wins.
10. Services return named fields, never whole database rows.

## Which doc to read

| When you                             | Read                                                                          |
| ------------------------------------ | ----------------------------------------------------------------------------- |
| Start or change a feature            | `docs/guides/start-a-feature.md`, then the feature's spec in `docs/features/` |
| Work on a feature with no docs       | `docs/guides/start-a-feature.md`, flow C                                      |
| Write a route, service or repository | `src/server/AGENTS.md` (loads in that folder), `docs/standards/api.md`        |
| Touch auth, policies or user data    | `docs/standards/security.md`                                                  |
| Change the schema or a migration     | `docs/standards/data.md`                                                      |
| Use a Void feature                   | `docs/void.md`, then `node_modules/void/docs/`                                |
| Deploy, roll back or fix production  | `docs/runbook.md`                                                             |
| Build a page or component            | `src/app/AGENTS.md`, `docs/standards/frontend.md`                             |
| Write tests                          | `docs/standards/testing.md`                                                   |
| Review a change                      | `docs/standards/review.md`                                                    |
| Need a past decision                 | `docs/decisions/README.md` (titles first)                                     |
| Need where things stand              | `docs/current-state.md`                                                       |

Read long docs by section: `grep -n '^#' <doc>`, then read only the part you need.

## Done means

1. `vp check` and `npm test` both pass.
2. The feature spec matches what the code does now, in the same change.
3. `docs/current-state.md` is updated in place. Don't append history.
4. New questions are in `docs/open-questions.md`. New decisions are a new file in `docs/decisions/`.
