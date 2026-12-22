# 0007. Migrations work with the live code

Status: accepted (starter kit)

## Context

`void deploy` applies migrations, then switches the code. For a moment, and after a rollback, old code runs on the new schema.

## Decision

Every migration must work with the code that is live now. Add first, drop later: add a column or table, deploy code that uses it, then drop the old one in a later deploy. Rename = add, copy, switch, drop.

## Alternatives

- Change schema and code together: breaks during the switch and makes `void project rollback` unsafe.

## Consequences

- Some changes take two deploys. The feature spec says which.
