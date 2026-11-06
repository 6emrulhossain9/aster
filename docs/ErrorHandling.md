# Error handling

## Principles

- Validate at the boundary, explain plainly, never lose the user's input.
- Server actions return `{ ok: false, error }` for expected failures; thrown responses are reserved for redirects and unrecoverable faults.
- Route-level failures render branded states instead of framework dumps.
- Local store failures are surfaced as human-readable messages, not raw paths or stack traces.

## Layers

| Layer | Behaviour |
|---|---|
| **Zod (server action)** | Returns the first field error as a string; actions that mutate return `{ ok: false, error }` |
| **Domain mutation** | Throws errors such as `"That post is no longer available."` for impossible states |
| **Server action wrapper** | Catches expected errors and returns `{ ok: false, error }`; rate limits return a "Slow down for a moment" message |
| **Client form** | Keeps values, shows inline error or toast, disables submit while pending |
| **Route** | `not-found.tsx` for missing entities; `error.tsx` for uncaught rendering errors with retry |
| **Loading** | `app/(app)/loading.tsx` shows a branded skeleton during navigation |

## User-facing states

- Empty feed / no results: explanatory empty state with a next action.
- No comments/replies: invitation to start the conversation.
- Message request: composer disabled with an explicit accept/decline prompt.
- Private profile: content hidden with a follow prompt.
- Call permission denied: dialog explains how to retry enabling the device.
- Upload failure: toast with the reason; existing media is preserved.
- Report success: confirmation toast; queue updates after revalidation.

## Development checks

- `npm run typecheck` catches invalid view-model props.
- `npm run lint` catches unsafe patterns and unused code.
- `npm run test` covers validation and formatting rules.
- Playwright smoke tests assert the critical path and page errors.

## Production follow-up

Add structured server logging with request IDs, Supabase error mapping, retry/backoff for transient network failures, and Sentry (or equivalent) before launch. Do not show provider error text to users.
