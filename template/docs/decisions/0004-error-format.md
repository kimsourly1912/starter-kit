# 0004. One error format with the request id

Status: accepted (starter kit)

## Context

Clients and logs need one way to read failures. Void returns the response of any thrown error that has `getResponse()`, but answers unknown `/api` errors with plain text.

## Decision

Every API error is `{ error: { code, message, details, requestId } }`. `createAppError()` builds a plain `Error` with `getResponse()`. `middleware/01.request.ts` turns unknown `/api` errors into `INTERNAL` 500. `requestId` is the request's `cf-ray` on Cloudflare, the same id Void shows on error pages.

The one exception: `withValidator` input errors keep Void's 400 shape, `{ error: "Validation failed", issues }`, because it keeps typed fetch and form field errors. The client reads both.

## Alternatives

- Our own validator wrapper to force one shape: loses typed fetch.
- An error class: against the functional-only rule, and not needed.

## Consequences

- `readApiError` in `src/app/lib/api-error.ts` handles both shapes.
