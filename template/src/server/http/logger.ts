import { logger } from "void/log";
import { getRequestId } from "./request-id";

// Use this logger in services and helpers. Every line carries the request id.
// Never log secrets, passwords, tokens or whole request bodies.
export function getLogger() {
  return logger.child({ requestId: getRequestId() });
}
