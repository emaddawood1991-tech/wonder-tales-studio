# Website Compliance Report

**Final status:** NOT READY FOR DEPLOYMENT

<!-- website-compliance:status {"status":"NOT READY FOR DEPLOYMENT","critical":0,"high":1,"blocking":1,"date":"2026-12-31","fingerprint":"a19b7760efc5d9926ec4f43423bf5e37602a1c7d282a1e99dffecb75777e0ac7"} -->

> Technical verification only. This is not legal advice and does not certify legal or WCAG compliance.

- **Project name:** Wonder Tales Studio
- **Audit date:** 2026-12-31
- **Website type:** children's storybook creation web app
- **Open critical:** 0 · **Open high:** 1 · **Blocking manual reviews:** 1
- **Source fingerprint:** `a19b7760efc5d992` (any source change makes this report stale)

## Applicable jurisdictions

| Law or regime | Applies | Facts relied on | Verified |
|---|---|---|---|
| GDPR / UK GDPR | unclear - legal review | Worldwide audience, operator location unconfirmed. AI-off: book and child data stay in the browser; the host processes visitors' connection data. | not verified |
| COPPA (US) | unclear - legal review | App is stated to be for adults and collects no child data server-side in the AI-off build; whether the design is child-directed is a legal question. | not verified |
| UAE PDPL | unclear - legal review | Operator location unconfirmed. AI-off: no child data or photograph is collected by the operator. | not verified |
| EU AI Act transparency | unclear - legal review | No AI feature is offered in the AI-off build. Scope: AI-off build only. Turning AI on makes this blocking again. | not verified |

## Mandatory compliance categories (15)

| # | Category | Result | Summary | Evidence | Fix |
|---|---|---|---|---|---|
| 1 | Privacy Policy | MANUAL REVIEW REQUIRED | Privacy page is linked from all 10 routes and matches the observed AI-off behaviour, including a hosting section. Not reviewed by a lawyer. Wording gap in F-06. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026; app/privacy/page.tsx | - |
| 2 | Terms and Conditions | MANUAL REVIEW REQUIRED | Draft terms exist and are linked from all 10 routes; not reviewed by a lawyer. | app/terms/page.tsx; compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026 | - |
| 3 | Refund and Cancellation Policy | NOT APPLICABLE | Nothing is sold: no payments, subscriptions or orders in code or UI. | - | - |
| 4 | Cookie Policy | NOT APPLICABLE | No cookies, analytics or trackers. The only web storage is the 'Pause motion' choice, written on the visitor's click and disclosed in the privacy page; IndexedDB and the service worker cache provide the requested app. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026: cookies 0, storage empty until Pause motion | - |
| 5 | Cookie consent controls | NOT APPLICABLE | No non-essential storage or tracker to consent to. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026: cookies 0, no external origins | - |
| 6 | Forms, marketing consent and unsubscribe | NOT APPLICABLE | No marketing forms, sign-up, email collection or messaging. | - | - |
| 7 | Data access, deletion and account deletion | PASS | No accounts or server copies; delete-all empties the local library. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026: after 'Delete all my data', /books shows 'No books yet.'; app/settings/page.tsx | - |
| 8 | Data retention and minimisation | PASS | In the AI-off flow nothing entered was transmitted: no non-GET request, no external origin, and the test child name appeared in no request. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026; compliance-evidence/auditor/keyboard.mjs (editor picture upload: no network send) | - |
| 9 | Third-party services and data transfers | MANUAL REVIEW REQUIRED | AI-off: the only third party seen is the host (Vercel, not yet deployed). No browser request left the origin and the three API routes answer 403. The earlier blocking concern (children's photographs sent to AI providers) does not arise in this build. Hosting terms and transfer wording are unreviewed. Scope: AI-off build only. Turning AI on makes this blocking again. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026; curl POST /api/models, /api/generate/text, /api/generate/image: 403; providers/api.ts AI_ENABLED guard | - |
| 10 | Business identification and contact information | MANUAL REVIEW REQUIRED | Operator name 'Dawoud Labs' and a contact email show on the local build. No legal entity or postal address is confirmed; whether a free service needs them depends on the operator's location. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026: no [REQUIRED] placeholder; screenshots in compliance-evidence/auditor/ | - |
| 11 | Consumer protection and pricing transparency | PASS | Free app with no prices, fees or paid tier shown in the AI-off build. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026; app/page.tsx | - |
| 12 | Dark patterns and subscription fairness | NOT APPLICABLE | No pricing, subscriptions, urgency, upsells or pre-ticked consent. | - | - |
| 13 | Reviews, testimonials and claims | LOW | No testimonials, ratings or certifications. One status claim is unsupported (F-07). | components/AiOff.tsx:4; features/pdf-export/ExportPanel.tsx states limits | - |
| 14 | Accessibility (WCAG 2.2 AA) | MANUAL REVIEW REQUIRED | No axe violations on 10 routes, no overflow at 320 px, main task completes with Tab and Enter only, visible focus, footer characters work by keyboard, reduced motion and the pause button stop all motion. No screen-reader, 200% zoom or full manual contrast pass; exported PDFs are images. | compliance-evidence/audit.md; compliance-evidence/auditor/{walk,motion,keyboard,contrast}.mjs | - |
| 15 | Jurisdiction and industry-specific requirements | MANUAL REVIEW REQUIRED | Children's privacy laws: not blocking for this AI-off build because the operator receives no child detail or photograph (observed). This is a technical assessment, not a legal conclusion; no lawyer has reviewed it. Scope: AI-off build only. Turning AI on makes this blocking again. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026 | - |

## Additional security and quality checks

| Check | Result | Summary | Evidence | Fix |
|---|---|---|---|---|
| security-headers | MANUAL REVIEW REQUIRED | CSP (with 'unsafe-inline'), HSTS, nosniff, Referrer-Policy, Permissions-Policy and frame-ancestors seen on the local server; recheck on the live URL. | curl -D - http://localhost:3414/, /privacy, /api/models, 404; next.config.ts | - |
| secrets | PASS | No key patterns in source, client bundle or git history; only .env.example was ever committed. .env.production.local is ignored by git (.gitignore:34) and by the Vercel CLI default list; its content was not read by the auditor. | grep for key patterns (only match: the string 'sk-async-storage-instance' in Next trace files); git log --all; audit.mjs source scan; vercel.com/docs/builds/build-features | - |
| dependencies | PASS | No known vulnerabilities in runtime dependencies. | npm audit --omit=dev: found 0 vulnerabilities (31 Dec 2026) | - |
| forms | PASS | Fields are labelled; API routes refuse all requests when AI is off and validate input when on; no server-side form handling otherwise. | curl POST: 403; providers/api.ts; npm test 18 passed; audit.mjs no label findings | - |
| authentication | NOT APPLICABLE | No accounts, sign-in or per-user server data. | - | - |
| payments | NOT APPLICABLE | The app takes no payments. | - | - |
| mobile | PASS | No sideways scrolling at 320 px on 10 routes; small targets are spaced or inline links and axe target-size passed. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026; e2e phone-width test passed | - |
| links | MANUAL REVIEW REQUIRED | 44 internal links return success. The two GitHub links (source code, run-it-yourself) were not requested; check they open for a signed-out visitor. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026 | - |
| console | PASS | No console errors or warnings and no failed requests across 10 routes and the book flow. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026 | - |
| unsubscribe | NOT APPLICABLE | The app sends no email or messages. | - | - |
| account-deletion | NOT APPLICABLE | There are no accounts; local deletion is covered in category 7. | - | - |
| production-config | MANUAL REVIEW REQUIRED (blocking) | Not deployed. Vercel environment variables are unverified: NEXT_PUBLIC_ENABLE_AI must be absent (otherwise unreviewed photo and AI transfers go live) and NEXT_PUBLIC_CONTACT_EMAIL must be set (otherwise '[REQUIRED: contact email]' goes live). The local .env file supplying them does not reach Vercel. | components/contact.tsx:4; features/flags.ts:5; no .vercel folder in the project | Set and confirm both in Vercel before the first production build (Production and Preview). Do not use 'vercel deploy --prebuilt' or upload a locally built output: a local build reads .env.production.local, which turns AI on. |
| tests-build | PASS | Lint, type check and unit tests pass; 5 browser tests pass against the served AI-off build, which is newer than every source file. The auditor did not rebuild (instructed); the AI-on browser tests were not run. | npm run lint; tsc --noEmit; npm test 18 passed; AI_OFF=true playwright 5 passed; .next/BUILD_ID 13:49 | - |

## Test evidence

| Test | Command or method | Observed result | When |
|---|---|---|---|
| audit.mjs | audit.mjs --url http://localhost:3414 --pages (10 routes) --src . | 12 manual-review items only | 31 Dec 2026 |
| unit | npm test | 18 passed | 31 Dec 2026 |
| lint and types | npm run lint; npx tsc --noEmit --incremental false | exit 0 | 31 Dec 2026 |
| browser | AI_OFF=true playwright test -c compliance-evidence/auditor/pw.config.mjs -g (AI-off, motion, library, installable, phone) | 5 passed | 31 Dec 2026 |
| dependencies | npm audit --omit=dev | 0 vulnerabilities | 31 Dec 2026 |

## Identified problems

| ID | Severity | Problem | Evidence | Status |
|---|---|---|---|---|
| F-01 | HIGH | No contact email for the operator | [REQUIRED: contact email] visible on every page footer, /privacy and /terms | fixed |
| F-02 | MEDIUM | Rights to redistribute the cover artwork | public/covers cropped from an image supplied in chat | fixed |
| F-03 | HIGH | Story buttons' accessible names did not contain their visible text | axe label-content-name-mismatch, 25 nodes on / | fixed |
| F-04 | HIGH | Reviewed release is not committed: origin/main would publish AI and photo upload ON | git status: features/flags.ts, components/AiOff.tsx, SiteFooter.tsx, StorySky.tsx, components/ui/ untracked; privacy page, providers/api.ts and others modified. HEAD = origin/main = eab9ca0 has no AI_ENABLED switch and has photo inputs at features/character-studio/CharacterStudio.tsx:82 and :115 (HEAD line numbers). README.md:40 tells the owner to import the repository in Vercel. | open |
| F-05 | MEDIUM | Vendored footer lacks the MIT notice and a visible link back on the site | components/ui/doodle-crew-footer.tsx:3 and components/ui/doodle/{art.tsx,logic.ts,styles.ts}:1 carry a credit comment only. 21st.dev lists the component as MIT (author Kedhareswer Naidu); MIT requires the copyright and permission notice in copies. 21st.dev terms (read 31 Dec 2026) require a clear, visible link back to the component page when redistributing to other websites; the link is only in README.md:46, not in components/SiteFooter.tsx:37-59, which shows '(c) Dawoud Labs - MIT licence'. | open |
| F-06 | LOW | 'Photo upload is switched off' is broader than the behaviour | app/privacy/page.tsx:20 says AI features and photo upload are off; the editor still accepts a picture (features/illustration-engine/PageArt.tsx:77) and project files with photographs can be opened (app/books/page.tsx:33). Both stay on the device (no network send observed). | open |
| F-07 | LOW | Page says a privacy review is pending; none is on record as commissioned | components/AiOff.tsx:4 | open |
| F-08 | LOW | Animated stars pass behind body text | compliance-evidence/auditor/home-320.png; app/globals.css:52-53 | open |
| F-09 | LOW | CI and README still describe the AI-on configuration | .github/workflows/ci.yml:12 builds with NEXT_PUBLIC_ENABLE_AI=true, so tests/e2e/ai-off.spec.ts is skipped in CI; README.md:42 says to test a picture with your key after deploying. | open |

## Implemented fixes

| ID | Fix | Retest evidence |
|---|---|---|
| F-01 | Owner chose a contact email; set in .env.production.local | Email shows on the local AI-off build (auditor walkthrough). Vercel value unverified: see production-config. |
| F-02 | Owner confirmed ownership in chat on 31 Dec 2026 | Owner's statement recorded in README.md |
| F-03 | Visible text plus screen-reader suffix | audit.mjs rerun: rule no longer reported |

## Remaining risks

- HIGH F-04: Reviewed release is not committed: origin/main would publish AI and photo upload ON
- MEDIUM F-05: Vendored footer lacks the MIT notice and a visible link back on the site
- LOW F-06: 'Photo upload is switched off' is broader than the behaviour
- LOW F-07: Page says a privacy review is pending; none is on record as commissioned
- LOW F-08: Animated stars pass behind body text
- LOW F-09: CI and README still describe the AI-on configuration
- Not deployed: live headers, environment variables, HTTPS, Vercel dashboard features and logging not checked
- No .env file was opened by the auditor (deny rule); the audit script's own secret scan covers them and reported nothing
- Build not rerun by the auditor; AI-on behaviour not tested or assessed for release
- GitHub links and repository visibility not checked
- Heuristic contrast check assumes solid or approximate backgrounds

## Requires manual or legal review

- Lawyer review of privacy page, terms, children's privacy and jurisdiction (none done; owner has been given no legal conclusion)
- Screen-reader pass and 200% zoom
- Printer proof
- Cover artwork rights rest on the owner's statement
- Privacy Policy: Privacy page is linked from all 10 routes and matches the observed AI-off behaviour, including a hosting section. Not reviewed by a lawyer. Wording gap in F-06.
- Terms and Conditions: Draft terms exist and are linked from all 10 routes; not reviewed by a lawyer.
- Third-party services and data transfers: AI-off: the only third party seen is the host (Vercel, not yet deployed). No browser request left the origin and the three API routes answer 403. The earlier blocking concern (children's photographs sent to AI providers) does not arise in this build. Hosting terms and transfer wording are unreviewed. Scope: AI-off build only. Turning AI on makes this blocking again.
- Business identification and contact information: Operator name 'Dawoud Labs' and a contact email show on the local build. No legal entity or postal address is confirmed; whether a free service needs them depends on the operator's location.
- Accessibility (WCAG 2.2 AA): No axe violations on 10 routes, no overflow at 320 px, main task completes with Tab and Enter only, visible focus, footer characters work by keyboard, reduced motion and the pause button stop all motion. No screen-reader, 200% zoom or full manual contrast pass; exported PDFs are images.
- Jurisdiction and industry-specific requirements: Children's privacy laws: not blocking for this AI-off build because the operator receives no child detail or photograph (observed). This is a technical assessment, not a legal conclusion; no lawyer has reviewed it. Scope: AI-off build only. Turning AI on makes this blocking again.
- security-headers: CSP (with 'unsafe-inline'), HSTS, nosniff, Referrer-Policy, Permissions-Policy and frame-ancestors seen on the local server; recheck on the live URL.
- links: 44 internal links return success. The two GitHub links (source code, run-it-yourself) were not requested; check they open for a signed-out visitor.
- production-config: Not deployed. Vercel environment variables are unverified: NEXT_PUBLIC_ENABLE_AI must be absent (otherwise unreviewed photo and AI transfers go live) and NEXT_PUBLIC_CONTACT_EMAIL must be set (otherwise '[REQUIRED: contact email]' goes live). The local .env file supplying them does not reach Vercel.

## Report generator notes

None recorded.

## Deployment readiness

**NOT READY FOR DEPLOYMENT**
