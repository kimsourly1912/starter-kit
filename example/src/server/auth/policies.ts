import type { Actor } from "./actor";

// The one list of policies. Default deny: a policy that is not in this list is an internal error.
// Exact names only, no wildcards. Never compare role names or email domains in routes or pages:
// add a policy here and call requireActor({ context: c, policy: "<name>" }) instead.
//
// Ownership is not checked here. Every repository query is scoped by userId, so a user only
// reaches their own rows. A policy answers "may this actor do this kind of action at all?".

export interface PolicyCheckInput {
  actor: Actor;
}

export type PolicyCheck = (input: PolicyCheckInput) => boolean;

// Rules that policies reuse.
export function signedIn(input: PolicyCheckInput) {
  const { actor } = input;
  return actor.userId.length > 0;
}

export const policies = {
  // One line per action, named <feature>.<action>.
  "note.read": signedIn,
  "note.create": signedIn,
  "note.update": signedIn,
  "note.delete": signedIn,
} satisfies Record<string, PolicyCheck>;

export type PolicyName = keyof typeof policies;
