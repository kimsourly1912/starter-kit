import { createAppError } from "./app-error";

// Shared errors. Feature errors live in <feature>.errors.ts and use createAppError the same way.

export interface NotFoundInput {
  resource: string;
}

// 404 also covers "exists but belongs to someone else", so ids can't be probed.
export function notFoundError(input: NotFoundInput) {
  const { resource } = input;
  return createAppError({
    code: "NOT_FOUND",
    status: 404,
    message: `${resource} not found`,
    details: { resource },
  });
}

export interface RevisionConflictInput {
  resource: string;
  currentRevision: number;
}

export function revisionConflictError(input: RevisionConflictInput) {
  const { resource, currentRevision } = input;
  return createAppError({
    code: "REVISION_CONFLICT",
    status: 409,
    message: `${resource} was changed by someone else. Reload and try again.`,
    details: { resource, currentRevision },
  });
}

export function unauthorizedError() {
  return createAppError({ code: "UNAUTHORIZED", status: 401, message: "Sign in to continue" });
}

export function forbiddenError() {
  return createAppError({ code: "FORBIDDEN", status: 403, message: "Not allowed" });
}

// The policy name goes to the log, not to the client.
export function unknownPolicyError() {
  return createAppError({
    code: "INTERNAL",
    status: 500,
    message: "Internal server error",
  });
}
