# Frontend rules (src/app and pages)

These load when you work in `src/app/`. Read `docs/standards/frontend.md` for screens and forms.

- UI library: Nuxt UI (`UButton`, `UInput`, `UForm`...). Shared UI only in `src/app/components/`.
- Feature UI in `src/app/features/<feature>/`, with `index.ts` as the only door.
- Pages in `pages/` stay thin. Data comes from the page's `.server.ts` loader.
- Call API routes with typed `fetch` from `void/client`. Never write response types by hand.
- Read every failed call with `readApiError({ error })` from `src/app/lib/api-error.ts`.
- Links use `routeUrl()` so a wrong path fails `vp check`.
- Every edit form sends `expectedRevision`. On 409, keep the user's input, show "changed by someone else", and offer reload.
- Every screen handles: loading, empty, error (with the request id), and success.
- Hiding a button is not security. The server checks every action.
- Never import from `src/server/` or `void/db`.
- No inline `style` or `<script>` blocks: CSP is on.
