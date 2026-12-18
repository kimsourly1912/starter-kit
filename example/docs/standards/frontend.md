# Frontend standard

## Every screen has four states

| State   | Show                                                              |
| ------- | ----------------------------------------------------------------- |
| Loading | A skeleton or spinner where the data will be. Never a blank page. |
| Empty   | What this is for, and the one action that fills it.               |
| Error   | The message, a retry, and the request id for unexpected errors.   |
| Success | The data.                                                         |

## Data loading

- Page data comes from the page's `.server.ts` loader. The loader calls a service, like a route does.
- After a change, reload with the action result or `router.refresh()`. Don't keep a second copy of server data.
- Call API routes with typed `fetch` from `void/client`. Response types come from the server; never write them by hand.
- Read every failure with `readApiError({ error })`.

## Forms

- Page forms: `useForm` from `@void/vue` with `{ throwOnError: false }`. Field errors land in `form.errors`, other errors in `form.error`.
- Other forms: Nuxt UI `UForm` with the same input schema from `src/shared/contracts/`.
- Disable submit while pending. Keep the input after an error.
- Validate on the client for speed; the server validates again for safety.

## Edits with revisions

- Load `revision` with the item. Send it back as `expectedRevision`.
- On 409 `REVISION_CONFLICT`: keep the user's input, say "This changed since you opened it", and offer **Reload**. Never resend with the new revision on the user's behalf.

## UI

- Nuxt UI components first. Shared components go in `src/app/components/`, feature components in `src/app/features/<f>/`.
- No inline `style` attributes or `<script>` tags: CSP is on.
- Links and redirects use `routeUrl()`, so a wrong path fails `vp check`.
- Text a person reads is plain and short. Error text says what to do next.
