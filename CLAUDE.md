@AGENTS.md

# Wonder Tales Studio

See docs/architecture.md and docs/skills.md. Checks: `npm run lint && npm run typecheck && npm test && npm run build && npm run test:e2e`.

- Keys stay in memory only. Photographs stay in IndexedDB. Never log either.
- All drawing goes through `features/pdf-export/render.ts`.
- Gotcha: `window.scrollTo` returns a Promise in current Chrome; never return it from an effect.
- Gotcha: stop a running `next start` before rebuilding, or it serves stale files.

## Status (31 Dec 2026)

Done: phases 1-8 and local testing (unit and browser tests).
Owner reported on 31 Dec 2026 that a live story and a live picture both worked (provider and model not recorded).
Public site runs with AI and reference-photo upload OFF (`NEXT_PUBLIC_ENABLE_AI` unset); local use sets it to true. Test the off build with `AI_OFF=true npx playwright test ai-off`.
Vercel project `dawoudlabs/wonder-tales-studio` exists with the contact email set; not connected to Git.
Not done: commit and push of the restyle, auditor retest, deploy, live-site checks; live test of translation, photo character sheet and other providers; lawyer review; screen-reader pass; printer proof; UI translation.
