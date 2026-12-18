import { afterAll, beforeAll, expect, it } from "vite-plus/test";
import { createTestApp } from "void/testing";
import type { TestApp } from "void/testing";
import { signUp } from "./helpers/auth";

// Server render only. Clicks need a browser test, which this kit does not set up yet.
let app: TestApp;
beforeAll(async () => {
  app = await createTestApp();
});
afterAll(() => app.dispose());

it("sends a signed-out visitor to the sign-in page", async () => {
  const response = await app.fetch("/", { headers: { accept: "text/html" }, redirect: "manual" });
  expect([302, 303, 307]).toContain(response.status);
  expect(response.headers.get("location")).toContain("/sign-in");
});

it("renders the sign-in page with Nuxt UI and a CSP header", async () => {
  const response = await app.fetch("/sign-in", { headers: { accept: "text/html" } });
  const html = await response.text();
  expect(response.status, html.slice(0, 500)).toBe(200);
  expect(response.headers.get("content-security-policy")).toBeTruthy();
  expect(html).toContain('data-test="sign-in-form"');
});

it("renders the notes page for a signed-in user", async () => {
  const cookie = await signUp({ app, email: "page@example.com" });
  const response = await app.fetch("/", { headers: { accept: "text/html", cookie } });
  const html = await response.text();
  expect(response.status, html.slice(0, 500)).toBe(200);
  expect(html).toContain('data-test="add-note"');
  expect(html).toContain('data-test="empty"');
});
