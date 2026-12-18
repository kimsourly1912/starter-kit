# Review checklist

Use for every change, by an agent or by hand. A "no" is a finding.

## Every change

- [ ] Does the change do what the feature spec says? Is the spec updated in the same change?
- [ ] `vp check` and `npm test` pass.
- [ ] No class, no function with many loose parameters, no `any`, no unsafe type assertion.
- [ ] No new rule or doc that repeats one that exists.

<!-- only:fullstack,backend -->
## Backend

- [ ] Handler: `withValidator`, then `requireActor` with an exact policy, then one service call.
- [ ] New policy added to `policies.ts`. No role or email checks anywhere else.
- [ ] Every query on user data filters by `userId`.
- [ ] Edits and deletes check `expectedRevision`; stale gets 409; another user's row gets 404.
- [ ] One `runBatch` per use case, with guards where a row count matters.
- [ ] Service returns named fields, never whole rows.
- [ ] Errors use `createAppError`. No stack traces or SQL in `details`.
- [ ] Migration read line by line. Works with the live code (add first, drop later).
- [ ] Delete rule chosen for each new relation.
- [ ] Tests from `docs/standards/testing.md` for each new route.
<!-- /only -->
<!-- only:fullstack,frontend -->
## Frontend

- [ ] Loading, empty, error and success states.
- [ ] Failures read with `readApiError`; unexpected errors show the request id.
- [ ] Edits send `expectedRevision`; 409 keeps the input and offers reload.
- [ ] No access decision made only in the UI.
- [ ] Nuxt UI components; no inline styles or scripts.
<!-- /only -->
