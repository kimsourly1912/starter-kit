// What the apply script copies, per app type.
// owner "kit": the kit keeps this file the same in every project. `apply.mjs --check` compares it.
// owner "project": copied once, then the project owns and edits it.
// voidOnly: skipped with --no-void (a frontend that Void doesn't build).

const ALL = ["fullstack", "backend", "frontend"];
const SERVER = ["fullstack", "backend"];
const UI = ["fullstack", "frontend"];

export const files = [
  // Git: the same line endings on Windows, macOS and Linux
  { path: ".gitattributes", types: ALL, owner: "project" },

  // Docs
  { path: "docs/README.md", types: ALL, owner: "project" },
  { path: "docs/current-state.md", types: ALL, owner: "project" },
  { path: "docs/open-questions.md", types: ALL, owner: "project" },
  { path: "docs/architecture.md", types: SERVER, owner: "project" },
  { path: "docs/void.md", types: ALL, owner: "project", voidOnly: true },
  { path: "docs/runbook.md", types: SERVER, owner: "project" },
  { path: "docs/standards/api.md", types: ALL, owner: "project" },
  { path: "docs/standards/security.md", types: ALL, owner: "project" },
  { path: "docs/standards/data.md", types: SERVER, owner: "project" },
  { path: "docs/standards/frontend.md", types: UI, owner: "project" },
  { path: "docs/standards/testing.md", types: ALL, owner: "project" },
  { path: "docs/standards/review.md", types: ALL, owner: "project" },
  { path: "docs/guides/start-a-feature.md", types: ALL, owner: "project" },
  { path: "docs/features/_template.md", types: ALL, owner: "project" },
  { path: "docs/features/_template-lite.md", types: ALL, owner: "project" },
  { path: "docs/decisions/README.md", types: ALL, owner: "project" },
  { path: "docs/decisions/0001-void-pinned.md", types: ALL, owner: "project", voidOnly: true },
  { path: "docs/decisions/0002-native-void-vue.md", types: UI, owner: "project", voidOnly: true },
  { path: "docs/decisions/0003-better-auth-sessions.md", types: SERVER, owner: "project" },
  { path: "docs/decisions/0004-error-format.md", types: SERVER, owner: "project" },
  { path: "docs/decisions/0005-expected-revision.md", types: SERVER, owner: "project" },
  { path: "docs/decisions/0006-batch-guards.md", types: SERVER, owner: "project" },
  { path: "docs/decisions/0007-live-safe-migrations.md", types: SERVER, owner: "project" },
  { path: "src/server/AGENTS.md", types: SERVER, owner: "project" },
  { path: "src/app/AGENTS.md", types: UI, owner: "project", voidOnly: true },

  // Server code
  { path: "auth.ts", types: SERVER, owner: "project", voidOnly: true },
  { path: "middleware/01.request.ts", types: SERVER, owner: "kit", voidOnly: true },
  { path: "middleware/02.session-limit.ts", types: SERVER, owner: "kit", voidOnly: true },
  { path: "src/server/http/app-error.ts", types: SERVER, owner: "kit", voidOnly: true },
  { path: "src/server/http/errors.ts", types: SERVER, owner: "kit", voidOnly: true },
  { path: "src/server/http/logger.ts", types: SERVER, owner: "kit", voidOnly: true },
  { path: "src/server/http/request-id.ts", types: SERVER, owner: "kit", voidOnly: true },
  { path: "src/server/auth/actor.ts", types: SERVER, owner: "kit", voidOnly: true },
  { path: "src/server/auth/index.ts", types: SERVER, owner: "kit", voidOnly: true },
  { path: "src/server/auth/require-actor.ts", types: SERVER, owner: "kit", voidOnly: true },
  { path: "src/server/auth/session-limits.ts", types: SERVER, owner: "project", voidOnly: true },
  { path: "src/server/auth/policies.ts", types: SERVER, owner: "project", voidOnly: true },
  { path: "src/server/db/batch.ts", types: SERVER, owner: "kit", voidOnly: true },

  // Frontend code
  { path: "pages/layout.vue", types: UI, owner: "project", voidOnly: true },
  { path: "src/app/lib/api-error.ts", types: UI, owner: "kit", voidOnly: true },
  { path: "src/app/vue-app.ts", types: UI, owner: "kit", voidOnly: true },
  { path: "src/app/vue-shim.d.ts", types: UI, owner: "kit", voidOnly: true },
  { path: "src/app/ui.css", types: UI, owner: "kit", voidOnly: true },

  // Tests
  { path: "tests/kit/docs-size.test.ts", types: ALL, owner: "kit", voidOnly: true },
  { path: "tests/kit/architecture.test.ts", types: ALL, owner: "kit", voidOnly: true },
];

// Packages the project needs that void init doesn't add.
export const extraPackages = {
  fullstack: ["@nuxt/ui@4.13.3", "tailwindcss@4.3.5"],
  backend: [],
  frontend: ["@nuxt/ui@4.13.3", "tailwindcss@4.3.5"],
};
