@AGENTS.md

# Wonder Tales Studio

See docs/architecture.md and docs/skills.md. Checks: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`.

- Keys stay in memory only. Photographs stay in IndexedDB. Never log either.
- All drawing goes through `features/pdf-export/render.ts`.
- Gotcha: `window.scrollTo` returns a Promise in current Chrome; never return it from an effect.
- Gotcha: stop a running `next start` before rebuilding, or it serves stale files.

## Status (31 Dec 2026)

Done: phases 1-8 and local testing (unit and browser tests).
Not done: any live call to a real AI provider; lawyer review; manual screen-reader and keyboard pass; printer proof; UI translation; Vercel deploy (set NEXT_PUBLIC_CONTACT_EMAIL there; blocked on legal review of photo transfers and jurisdiction).
