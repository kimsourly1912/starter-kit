import type { CloudContext } from "void";
import { getUser, requireAuth } from "void/auth";
import { forbiddenError, unauthorizedError, unknownPolicyError } from "#server/http/errors";
import { getLogger } from "#server/http/logger";
import type { Actor } from "./actor";
import { policies } from "./policies";
import type { PolicyCheck, PolicyName } from "./policies";

export interface RequireActorInput {
  context: CloudContext;
  policy: PolicyName;
  // Pages only: send a signed-out visitor here instead of answering 401.
  signInPath?: string;
}

// Call first in every handler, loader and action that needs a signed-in user.
// 401 when signed out (or a redirect to signInPath on pages), 403 when the policy says no,
// 500 when the policy name is unknown (default deny).
export function requireActor(input: RequireActorInput): Actor {
  const { context, policy, signInPath } = input;
  if (signInPath) {
    requireAuth(context, { throwRedirect: signInPath });
  }
  // getUser, not requireAuth: requireAuth answers a plain-text 401, and the API answers in the kit format.
  const user = getUser();
  if (!user) {
    throw unauthorizedError();
  }
  const actor: Actor = { userId: user.id };
  const checks: Partial<Record<string, PolicyCheck>> = policies;
  const check = checks[policy];
  if (!check) {
    getLogger().error("unknown policy", { policy });
    throw unknownPolicyError();
  }
  if (!check({ actor })) {
    throw forbiddenError();
  }
  return actor;
}
