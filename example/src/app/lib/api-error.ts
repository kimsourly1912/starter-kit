import { FetchError } from "void/client";

// Reads any failed API call into one shape for the screen.
// Handles the kit's error format and Void's own 400 validation shape (the one accepted exception).

export interface ApiErrorView {
  status: number;
  code: string;
  message: string;
  requestId: string | null;
  // Field messages from validation, keyed by field path ("title", "profile.name").
  fieldErrors: Record<string, string>;
  details: unknown;
}

interface KitErrorBody {
  error: { code: string; message: string; details: unknown; requestId: string };
}

interface VoidValidationBody {
  error: "Validation failed";
  issues: Array<{ slot: string; issues: Array<{ message: string; path?: string }> }>;
}

function isKitErrorBody(value: unknown): value is KitErrorBody {
  if (typeof value !== "object" || value === null || !("error" in value)) {
    return false;
  }
  const { error } = value;
  return (
    typeof error === "object" && error !== null && "code" in error && typeof error.code === "string"
  );
}

function isVoidValidationBody(value: unknown): value is VoidValidationBody {
  return (
    typeof value === "object" &&
    value !== null &&
    "error" in value &&
    value.error === "Validation failed" &&
    "issues" in value &&
    Array.isArray(value.issues)
  );
}

export interface ReadApiErrorInput {
  error: unknown;
}

export function readApiError(input: ReadApiErrorInput): ApiErrorView {
  const { error } = input;
  if (!(error instanceof FetchError)) {
    return {
      status: 0,
      code: "NETWORK",
      message: "Could not reach the server. Check your connection and try again.",
      requestId: null,
      fieldErrors: {},
      details: null,
    };
  }
  const body: unknown = error.data;
  if (isKitErrorBody(body)) {
    return {
      status: error.status ?? 0,
      code: body.error.code,
      message: body.error.message,
      requestId: body.error.requestId,
      fieldErrors: {},
      details: body.error.details,
    };
  }
  if (isVoidValidationBody(body)) {
    const fieldErrors: Record<string, string> = {};
    for (const slot of body.issues) {
      for (const issue of slot.issues) {
        fieldErrors[issue.path ?? slot.slot] ??= issue.message;
      }
    }
    return {
      status: error.status ?? 0,
      code: "VALIDATION_FAILED",
      message: "Some fields need a fix.",
      requestId: null,
      fieldErrors,
      details: null,
    };
  }
  return {
    status: error.status ?? 0,
    code: "UNKNOWN",
    message: "Something went wrong. Try again.",
    requestId: null,
    fieldErrors: {},
    details: null,
  };
}
