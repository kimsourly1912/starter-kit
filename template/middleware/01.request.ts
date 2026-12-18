import { defineMiddleware } from "void";
import { hasResponse } from "#server/http/app-error";
import { setRequestId } from "#server/http/request-id";

// Runs first on every request.
// 1. Sets the request id that logs and errors carry.
// 2. Turns an unknown error on /api into the JSON error format. Without this, Void answers
//    /api errors with plain text. Errors that have getResponse() keep their own response.
export default defineMiddleware(async (c, next) => {
  const requestId = setRequestId({ cfRay: c.req.header("cf-ray") });
  await next();
  const isApi = c.req.path === "/api" || c.req.path.startsWith("/api/");
  if (isApi && c.error && !hasResponse(c.error)) {
    c.res = Response.json(
      { error: { code: "INTERNAL", message: "Internal server error", details: null, requestId } },
      { status: 500 },
    );
  }
});
