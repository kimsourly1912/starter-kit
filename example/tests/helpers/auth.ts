import type { TestApp } from "void/testing";

export interface SignUpInput {
  app: TestApp;
  email: string;
}

// Signs a new user up through Better Auth and returns the cookie header for later requests.
export async function signUp(input: SignUpInput): Promise<string> {
  const { app, email } = input;
  const response = await app.fetch("/api/auth/sign-up/email", {
    method: "POST",
    headers: { "content-type": "application/json", origin: app.url.origin },
    body: JSON.stringify({ name: "Test user", email, password: "correct horse battery" }),
  });
  if (response.status !== 200) {
    throw new Error(`Sign-up failed with ${response.status}: ${await response.text()}`);
  }
  return response.headers
    .getSetCookie()
    .map((value) => value.split(";")[0])
    .join("; ");
}

export interface JsonRequestInput {
  cookie: string;
  method: string;
  body?: unknown;
}

export function jsonRequest(input: JsonRequestInput): RequestInit {
  const { cookie, method, body } = input;
  return {
    method,
    headers: { cookie, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  };
}
