# Start a feature

Pick one flow:

- **A. Small:** one screen or one route, no new table, no new rule. Use `features/_template-lite.md`.
- **B. Large:** a new table, a new rule, money, access, or more than one screen. Use `features/_template.md`.
- **C. Existing feature with no docs:** document what the code does first, then change it.

## A. Small feature

1. Copy `features/_template-lite.md` to `features/<feature>.md`. Fill it in: goal, behaviour, done-when.
2. Ask the person every question the spec can't answer. Write the answers in the spec.
3. Build it. Copy patterns from the example app.
4. Run the done steps in `AGENTS.md`.

**Without the agent:** fill the lite template by hand, build, run `vp check` and `vp test`, update `current-state.md`.

## B. Large feature

1. Copy `features/_template.md` to `features/<feature>.md`.
2. Fill **Goal**, **Users and access**, **Behaviour** and **Data** first. Every rule gets a line. Unknowns go to **Open questions** and `open-questions.md`. Stop and ask before you build on an unknown.
3. Fill **API**, **Screens**, **Errors** and **Tests** from the standards docs.
4. The person reads the spec and says yes. Only then build.
5. Build in slices, each one working end to end: schema and migration, repository, service, route, screen, tests.
6. Update the spec when the code teaches you something. Never let them disagree.
7. Write a decision file for any choice with real alternatives.
8. Run the done steps in `AGENTS.md`.

**Without the agent:**

- [ ] Spec filled and agreed.
- [ ] Migration written and read line by line.
- [ ] Repository with `userId` on every query and `expectedRevision` on every edit.
- [ ] Service with one `runBatch` per use case.
- [ ] Route with `withValidator` and `requireActor`.
- [ ] Policy added to `policies.ts`.
- [ ] Screen with four states.
- [ ] Tests from `standards/testing.md`.
- [ ] `vp check`, `vp test`, `current-state.md`.

## C. Existing feature with no docs

The goal is a true record of today, not a wish list. Never guess why the code does something.

1. Copy `features/_template.md` to `features/<feature>.md`.
2. Read the feature's code: routes, services, repositories, schema, screens, tests.
3. Fill every section. Label **every line** with one of:
   - **Observed:** what the code does today, with the file it came from. `Observed: a note title is cut to 200 chars (src/server/features/notes/notes.service.ts)`
   - **Decided:** a rule a person confirmed, with their exact words and where they said it. `Decided: "titles can be empty" (<name>, chat 2026-12-18)`
   - **Unknown:** anything the code doesn't explain. Also add it to `open-questions.md`.
4. Ask the person about each **Unknown**. Turn answers into **Decided** lines.
5. Then, for a change, add a **Change request** block to the spec:

   ```md
   ## Change request (YYYY-MM-DD)

   Asked: "<the person's exact words>"

   | Area         | Does today                 | Wanted                   |
   | ------------ | -------------------------- | ------------------------ |
   | Title length | Observed: cut to 200 chars | Reject over 200 with 400 |
   ```

6. Slice work from the table rows, not from the whole feature. Each row is one change with its own test.

**Without the agent:** the same steps work by hand. The labels matter most: a reviewer can see at once what is fact, what is agreed and what is a guess.
