# Runbook

Production steps. Only a person runs them. An agent may prepare the commands.

## Deploy

1. `vp check` and `npm test` pass on the branch.
2. Read every new migration in `db/migrations/`. It must work with the code that is live now.
3. `void deploy`. D1 saves a restore point before it applies migrations.

## A bad deploy

1. `void project logs --level error` to see live errors.
2. Check that the old code still fits the current schema (migrations add first, drop later).
3. `void project rollback` to go back to the last deploy.

## A bad migration

1. If the live code needs the newer schema, roll back the code first: `void project rollback`.
2. `void db restore --bookmark <bookmark>` with the bookmark printed before the deploy's migrations. It discards every write after that point and rewinds migration history.
3. Fix or remove the failed migration, then deploy again.
4. Time Travel keeps 7 days on Workers Free, 30 on Workers Paid. Older mistakes need a new migration that reverses them.

## Secrets

- `void secret put <NAME>` for one value, `void secret sync` from your local env file.
- Never commit secrets. Never paste them into an agent chat.

## Find a failure

Every API error and every Void error page carries a reference id (the request's `cf-ray` on Cloudflare). Search the logs for that id.
