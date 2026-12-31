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
Live: https://wonder-tales-studio.vercel.app (deployed 31 Dec 2026 with `vercel deploy --prod`; Vercel is not connected to Git, so a push does not deploy). Live checks passed: headers, AI routes 403, no cookies or third-party requests.
Open LOW items: stars sit at full opacity with reduced motion; no `.vercelignore`.
Not done: live test of translation, photo character sheet and other providers; lawyer review (required before turning AI on); screen-reader pass; printer proof; UI translation.
