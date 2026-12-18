# Optional parts

Things the kit leaves out of v1 on purpose. Add one only when an app needs it, and record the choice in that app's `docs/decisions/`.

## Teams and organizations (multi-tenant)

Not in v1. When an app needs it:

- Add an `organizationId` to every tenant table, next to `userId`, and scope every repository query by both.
- Add a membership table and load the actor's memberships in `requireActor`.
- Policies check the membership role for the organization in the request. Platform admins never skip the tenant check.
- Better Auth's organization plugin may fit. Read `node_modules/void/docs/guide/auth.md` first.

## Void features to add when needed

Each gets a short doc in the app's `docs/` when it is first used: realtime (`guide/live.md`), queues and jobs, crons, workflows, email, R2 uploads with `void/storage`, AI, images, sandboxes, feature flags. Void's own docs for each are in `node_modules/void/docs/guide/`.

## Browser tests

The example tests pages by server render only. Clicks need a browser test runner, which the kit doesn't set up yet.
