import { getRequestId } from "./request-id";

// The one error format for every API error:
// { error: { code, message, details, requestId } }
// Void returns getResponse() from any thrown error that has it, so no class and no global hook are needed.

export interface CreateAppErrorInput {
  code: string;
  status: number;
  message: string;
  details?: unknown;
}

export interface AppError extends Error {
  code: string;
  status: number;
  details: unknown;
  getResponse: () => Response;
}

export function createAppError(input: CreateAppErrorInput): AppError {
  const { code, status, message, details = null } = input;
  const error = new Error(message);
  function getResponse() {
    return Response.json(
      { error: { code, message, details, requestId: getRequestId() } },
      { status },
    );
  }
  return Object.assign(error, { code, status, details, getResponse });
}

export function hasResponse(value: unknown): value is Error & { getResponse: () => Response } {
  return (
    value instanceof Error && "getResponse" in value && typeof value.getResponse === "function"
  );
}

export function isAppError(value: unknown): value is AppError {
  return hasResponse(value) && "code" in value && typeof value.code === "string";
}
