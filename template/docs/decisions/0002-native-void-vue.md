# 0002. Native Void app with Vue pages and Nuxt UI

Status: accepted (starter kit)

## Context

Void supports native Void apps and Nuxt on Void. Nuxt on Void loses Void-managed auth, `void/env` and `createTestApp` tests.

## Decision

New apps are native Void apps with Vue pages. The UI library is Nuxt UI in its plain Vue setup: `ui({ router: false })` in `vite.config.ts` and `app.use(ui)` in Void's app setup file (`src/app/vue-app.ts`).

## Alternatives

- Nuxt on Void: keeps Nuxt modules, loses the Void features above. Use only to move an existing Nuxt app.
- Another Vue UI library: possible, but Nuxt UI is what we already know.

## Consequences

- Pages use `.server.ts` loaders and actions, `useForm`, typed fetch and `routeUrl()`.
- Nuxt UI renders on the server with `csp: true` on.
