import { requestLocal } from "void";

// One id per request. On Cloudflare it is the cf-ray header, the same id Void shows on its
// error pages and writes in its error logs, so one id finds the page, the API error and the log line.
const requestIdLocal = requestLocal(() => ({ id: "" }));

function randomId() {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 16);
}

export interface SetRequestIdInput {
  cfRay: string | undefined;
}

// Called once, by middleware/01.request.ts.
export function setRequestId(input: SetRequestIdInput) {
  const { cfRay } = input;
  const state = requestIdLocal.get();
  state.id = cfRay && cfRay.length > 0 ? cfRay : randomId();
  return state.id;
}

export function getRequestId() {
  const state = requestIdLocal.get();
  if (state.id.length === 0) {
    state.id = randomId();
  }
  return state.id;
}
