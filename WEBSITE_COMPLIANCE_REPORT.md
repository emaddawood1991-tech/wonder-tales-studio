# Website Compliance Report

**Final status:** READY WITH DOCUMENTED LIMITATIONS

<!-- website-compliance:status {"status":"READY WITH DOCUMENTED LIMITATIONS","critical":0,"high":0,"blocking":0,"date":"2026-12-31","fingerprint":"4970979901ab633acfd4856852ffd43f4885fc54765af805c4cf7edda43eb16c"} -->

> Technical verification only. This is not legal advice and does not certify legal or WCAG compliance.

- **Project name:** Wonder Tales Studio
- **Audit date:** 2026-12-31
- **Website type:** children's storybook creation web app
- **Open critical:** 0 · **Open high:** 0 · **Blocking manual reviews:** 0
- **Source fingerprint:** `4970979901ab633a` (any source change makes this report stale)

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
| 1 | Privacy Policy | MANUAL REVIEW REQUIRED | Privacy page is linked from all 10 routes and matches the observed AI-off behaviour, including the corrected photo wording. Not reviewed by a lawyer. | Retest 31 Dec 2026 on 87db205: clean export of the commit, built with no local env files and a test email, served on :3420; compliance-evidence/auditor/*.mjs; app/privacy/page.tsx:20 | - |
| 2 | Terms and Conditions | MANUAL REVIEW REQUIRED | Draft terms exist and are linked from all 10 routes; not reviewed by a lawyer. | app/terms/page.tsx; Retest 31 Dec 2026 on 87db205: clean export of the commit, built with no local env files and a test email, served on :3420; compliance-evidence/auditor/*.mjs | - |
| 3 | Refund and Cancellation Policy | NOT APPLICABLE | Nothing is sold: no payments, subscriptions or orders in code or UI. | - | - |
| 4 | Cookie Policy | NOT APPLICABLE | No cookies, analytics or trackers. The only web storage is the 'Pause motion' choice, written on the visitor's click and disclosed in the privacy page; IndexedDB and the service worker cache provide the requested app. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026: cookies 0, storage empty until Pause motion | - |
| 5 | Cookie consent controls | NOT APPLICABLE | No non-essential storage or tracker to consent to. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026: cookies 0, no external origins | - |
| 6 | Forms, marketing consent and unsubscribe | NOT APPLICABLE | No marketing forms, sign-up, email collection or messaging. | - | - |
| 7 | Data access, deletion and account deletion | PASS | No accounts or server copies; delete-all empties the local library. | Retest 31 Dec 2026 on 87db205: clean export of the commit, built with no local env files and a test email, served on :3420; compliance-evidence/auditor/*.mjs: after 'Delete all my data', /books shows 'No books yet.' | - |
| 8 | Data retention and minimisation | PASS | In the AI-off flow nothing entered was transmitted: no non-GET request, no external origin, and the test child name appeared in no request. | Retest 31 Dec 2026 on 87db205: clean export of the commit, built with no local env files and a test email, served on :3420; compliance-evidence/auditor/*.mjs: no non-GET request, no external origin, test child name in no request; editor picture upload sent nothing | - |
| 9 | Third-party services and data transfers | MANUAL REVIEW REQUIRED | AI-off: the only third party seen is the host (Vercel, not yet deployed). No browser request left the origin and the three API routes answer 403. The earlier blocking concern (children's photographs sent to AI providers) does not arise in this build. Hosting terms and transfer wording are unreviewed. Scope: AI-off build only. Turning AI on makes this blocking again. | Retest 31 Dec 2026 on 87db205: clean export of the commit, built with no local env files and a test email, served on :3420; compliance-evidence/auditor/*.mjs; POST to the three /api routes: 403 | - |
| 10 | Business identification and contact information | MANUAL REVIEW REQUIRED | Operator name 'Dawoud Labs' and a contact email show on the local build. No legal entity or postal address is confirmed; whether a free service needs them depends on the operator's location. | Retest 31 Dec 2026 on 87db205: clean export of the commit, built with no local env files and a test email, served on :3420; compliance-evidence/auditor/*.mjs: operator name and contact link render; NEXT_PUBLIC_CONTACT_EMAIL exists in Vercel Production (value not read) | - |
| 11 | Consumer protection and pricing transparency | PASS | Free app with no prices, fees or paid tier shown in the AI-off build. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026; app/page.tsx | - |
| 12 | Dark patterns and subscription fairness | NOT APPLICABLE | No pricing, subscriptions, urgency, upsells or pre-ticked consent. | - | - |
| 13 | Reviews, testimonials and claims | PASS | No testimonials, ratings or certifications; the unsupported 'review pending' wording is gone. | components/AiOff.tsx; features/pdf-export/ExportPanel.tsx states limits; Retest 31 Dec 2026 on 87db205: clean export of the commit, built with no local env files and a test email, served on :3420; compliance-evidence/auditor/*.mjs | - |
| 14 | Accessibility (WCAG 2.2 AA) | MANUAL REVIEW REQUIRED | No axe violations on 10 routes, no overflow at 320 px, main task completes with Tab and Enter only, visible focus, footer characters work by keyboard, reduced motion and the pause button stop all motion. No screen-reader, 200% zoom or full manual contrast pass; exported PDFs are images. | compliance-evidence/audit.md (Retest 31 Dec 2026 on 87db205); compliance-evidence/auditor/{walk,motion,keyboard,contrast,stars}.mjs | - |
| 15 | Jurisdiction and industry-specific requirements | MANUAL REVIEW REQUIRED | Children's privacy laws: not blocking for this AI-off build because the operator receives no child detail or photograph (observed). This is a technical assessment, not a legal conclusion; no lawyer has reviewed it. Scope: AI-off build only. Turning AI on makes this blocking again. | compliance-evidence/auditor/walk.mjs on http://localhost:3414, 31 Dec 2026 | - |

## Additional security and quality checks

| Check | Result | Summary | Evidence | Fix |
|---|---|---|---|---|
| security-headers | MANUAL REVIEW REQUIRED | CSP (with 'unsafe-inline'), HSTS, nosniff, Referrer-Policy, Permissions-Policy and frame-ancestors seen on the local server; recheck on the live URL. | Retest 31 Dec 2026 on 87db205: headers present on / and a 404 of the local server; next.config.ts | - |
| secrets | PASS | No key patterns in source, client bundle or git history; only .env.example was ever committed. .env.production.local is ignored by git (.gitignore:34) and by the Vercel CLI default list; its content was not read by the auditor. | No key patterns in source, client bundle, git history or the extra folders a CLI deploy uploads (names-only grep). No env file is tracked. .env* is ignored by git (.gitignore:34); Vercel CLI 68.6.0 binary contains the .env.*.local exclusion, also documented at vercel.com/docs/builds/build-features. Env file contents not read by the auditor. | - |
| dependencies | PASS | No known vulnerabilities in runtime dependencies. | npm audit --omit=dev on the clean export: found 0 vulnerabilities | - |
| forms | PASS | Fields are labelled; API routes refuse all requests when AI is off and validate input when on; no server-side form handling otherwise. | POST to the three /api routes: 403; providers/api.ts; npm test 18 passed; audit.mjs no label findings | - |
| authentication | NOT APPLICABLE | No accounts, sign-in or per-user server data. | - | - |
| payments | NOT APPLICABLE | The app takes no payments. | - | - |
| mobile | PASS | No sideways scrolling at 320 px on 10 routes; small targets are spaced or inline links and axe target-size passed. | Retest 31 Dec 2026 on 87db205: clean export of the commit, built with no local env files and a test email, served on :3420; compliance-evidence/auditor/*.mjs: overflow 0 at 320 px on 10 routes; phone-width e2e passed | - |
| links | PASS | 44 internal links return success; the GitHub repository is public and the footer credit page exists. | Retest 31 Dec 2026 on 87db205: clean export of the commit, built with no local env files and a test email, served on :3420; compliance-evidence/auditor/*.mjs; gh repo view visibility: PUBLIC; 21st.dev component page returned HTTP 200 | - |
| console | PASS | No console errors or warnings and no failed requests across 10 routes and the book flow. | Retest 31 Dec 2026 on 87db205: clean export of the commit, built with no local env files and a test email, served on :3420; compliance-evidence/auditor/*.mjs: errors [] and failed requests [] across 10 routes and the book flow | - |
| unsubscribe | NOT APPLICABLE | The app sends no email or messages. | - | - |
| account-deletion | NOT APPLICABLE | There are no accounts; local deletion is covered in category 7. | - | - |
| production-config | MANUAL REVIEW REQUIRED | Blocking review resolved: the linked Vercel project has no NEXT_PUBLIC_ENABLE_AI in any environment and has NEXT_PUBLIC_CONTACT_EMAIL for Production; local env files are excluded from a CLI source deploy. Still to confirm on the live site: the email value, HTTPS, headers, the Vercel build (project Node 26.x; tested with 24; vercel.json sets the framework) and no added analytics or toolbar. | vercel env ls and vercel project inspect (31 Dec 2026, read-only; values not printed or pulled); Git repository: not connected; vercel.json committed | - |
| tests-build | PASS | Clean install, build, lint, types and unit tests pass on the committed source; 5 AI-off browser tests pass; CI passed on the same commit. | Retest 31 Dec 2026 on 87db205: npm ci; npm run build; lint; tsc; npm test 18 passed; playwright 5 passed; gh run list: 'Quality checks' success on 87db205 | - |

## Test evidence

| Test | Command or method | Observed result | When |
|---|---|---|---|
| audit.mjs | audit.mjs --url http://localhost:3420 --pages (10 routes) --src . | 12 manual-review items only | Retest 31 Dec 2026 on 87db205 |
| clean build | git archive HEAD; npm ci; npm run build (no env files) | succeeded | Retest 31 Dec 2026 on 87db205 |
| lint, types, unit | npm run lint; tsc --noEmit; npm test | exit 0; 18 passed | Retest 31 Dec 2026 on 87db205 |
| browser | AI_OFF=true playwright test (AI-off, motion, library, installable, phone) | 5 passed | Retest 31 Dec 2026 on 87db205 |
| CI | gh run list | Quality checks success on 87db205 | Retest 31 Dec 2026 on 87db205 |
| dependencies | npm audit --omit=dev | 0 vulnerabilities | Retest 31 Dec 2026 on 87db205 |

## Identified problems

| ID | Severity | Problem | Evidence | Status |
|---|---|---|---|---|
| F-01 | HIGH | No contact email for the operator | [REQUIRED: contact email] visible on every page footer, /privacy and /terms | fixed |
| F-02 | MEDIUM | Rights to redistribute the cover artwork | public/covers cropped from an image supplied in chat | fixed |
| F-03 | HIGH | Story buttons' accessible names did not contain their visible text | axe label-content-name-mismatch, 25 nodes on / | fixed |
| F-04 | HIGH | Reviewed release is not committed: origin/main would publish AI and photo upload ON | git status: features/flags.ts, components/AiOff.tsx, SiteFooter.tsx, StorySky.tsx, components/ui/ untracked; privacy page, providers/api.ts and others modified. HEAD = origin/main = eab9ca0 has no AI_ENABLED switch and has photo inputs at features/character-studio/CharacterStudio.tsx:82 and :115 (HEAD line numbers). README.md:40 tells the owner to import the repository in Vercel. | fixed |
| F-05 | MEDIUM | Vendored footer lacks the MIT notice and a visible link back on the site | components/ui/doodle-crew-footer.tsx:3 and components/ui/doodle/{art.tsx,logic.ts,styles.ts}:1 carry a credit comment only. 21st.dev lists the component as MIT (author Kedhareswer Naidu); MIT requires the copyright and permission notice in copies. 21st.dev terms (read 31 Dec 2026) require a clear, visible link back to the component page when redistributing to other websites; the link is only in README.md:46, not in components/SiteFooter.tsx:37-59, which shows '(c) Dawoud Labs - MIT licence'. | fixed |
| F-06 | LOW | 'Photo upload is switched off' is broader than the behaviour | app/privacy/page.tsx:20 says AI features and photo upload are off; the editor still accepts a picture (features/illustration-engine/PageArt.tsx:77) and project files with photographs can be opened (app/books/page.tsx:33). Both stay on the device (no network send observed). | fixed |
| F-07 | LOW | Page says a privacy review is pending; none is on record as commissioned | components/AiOff.tsx:4 | fixed |
| F-08 | LOW | Stars behind body text are full strength under reduced motion | Retest 31 Dec 2026 on 87db205: animated peak opacity now 0.6 (fixed for that case); with prefers-reduced-motion the computed opacity is 1 because the animation is removed (app/globals.css:52, :58, reduced-motion block). | open |
| F-09 | LOW | CI and README still describe the AI-on configuration | .github/workflows/ci.yml:12 builds with NEXT_PUBLIC_ENABLE_AI=true, so tests/e2e/ai-off.spec.ts is skipped in CI; README.md:42 says to test a picture with your key after deploying. | fixed |
| F-10 | LOW | No .vercelignore: a CLI deploy also uploads audit evidence and local tool folders | No .vercelignore in the project; .claude, .claude-flow, .impeccable, compliance-evidence are outside the CLI default exclusions. They are not served by the site; no key patterns found in them. | open |

## Implemented fixes

| ID | Fix | Retest evidence |
|---|---|---|
| F-01 | Owner chose a contact email; set in .env.production.local | Email shows on the local AI-off build (auditor walkthrough). Vercel value unverified: see production-config. |
| F-02 | Owner confirmed ownership in chat on 31 Dec 2026 | Owner's statement recorded in README.md |
| F-03 | Visible text plus screen-reader suffix | audit.mjs rerun: rule no longer reported |
| F-04 | Before any Git-based Vercel import or deploy, commit and push this exact source (a connected project auto-deploys on push, outside the gate), or deploy the source from this folder with the Vercel CLI after the report allows it. Then re-audit. | Retest 31 Dec 2026 on 87db205: HEAD, origin/main and git ls-remote all 87db205, tree clean, features/flags.ts and components/ui tracked, Vercel project not connected to Git. |
| F-05 | Add the author's MIT notice beside the vendored files and a visible credit link to https://21st.dev/@kedhareswer/components/doodle-crew-footer on the site. | Retest 31 Dec 2026 on 87db205: components/ui/doodle/LICENSE holds the MIT notice; a visible credit link to the component page renders in the footer (components/SiteFooter.tsx:57; auditor/footer-desktop.png). The plain editor and export footer does not show the drawing. |
| F-06 | Say that reference-photograph upload for AI is off and that pictures added in the editor stay on the device. | Retest 31 Dec 2026 on 87db205: app/privacy/page.tsx:20 now says reference-photo upload is off and editor pictures stay in the browser; matches observed network log. |
| F-07 | Owner confirms a review is arranged, or reword to 'has not been done'. | Retest 31 Dec 2026 on 87db205: components/AiOff.tsx now says 'switched off on this site for now'. |
| F-09 | Add an AI-off CI job and update the deploy steps. | Retest 31 Dec 2026 on 87db205: .github/workflows/ci.yml builds and tests the AI-off configuration and passed; README deploy step 4 corrected. |

## Remaining risks

- LOW F-08: Stars behind body text are full strength under reduced motion
- LOW F-10: No .vercelignore: a CLI deploy also uploads audit evidence and local tool folders
- Not deployed: live headers, HTTPS, the remote Vercel build and dashboard features not checked
- Vercel contact email value not read; presence only
- No .env file opened by the auditor (deny rule); the audit script's secret scan covers them and reported nothing
- AI-on behaviour not tested or assessed for release
- Heuristic contrast check assumes solid or approximate backgrounds

## Requires manual or legal review

- Lawyer review of privacy page, terms, children's privacy and jurisdiction (none done; owner has been given no legal conclusion)
- Screen-reader pass and 200% zoom
- Printer proof
- Cover artwork rights rest on the owner's statement
- Privacy Policy: Privacy page is linked from all 10 routes and matches the observed AI-off behaviour, including the corrected photo wording. Not reviewed by a lawyer.
- Terms and Conditions: Draft terms exist and are linked from all 10 routes; not reviewed by a lawyer.
- Third-party services and data transfers: AI-off: the only third party seen is the host (Vercel, not yet deployed). No browser request left the origin and the three API routes answer 403. The earlier blocking concern (children's photographs sent to AI providers) does not arise in this build. Hosting terms and transfer wording are unreviewed. Scope: AI-off build only. Turning AI on makes this blocking again.
- Business identification and contact information: Operator name 'Dawoud Labs' and a contact email show on the local build. No legal entity or postal address is confirmed; whether a free service needs them depends on the operator's location.
- Accessibility (WCAG 2.2 AA): No axe violations on 10 routes, no overflow at 320 px, main task completes with Tab and Enter only, visible focus, footer characters work by keyboard, reduced motion and the pause button stop all motion. No screen-reader, 200% zoom or full manual contrast pass; exported PDFs are images.
- Jurisdiction and industry-specific requirements: Children's privacy laws: not blocking for this AI-off build because the operator receives no child detail or photograph (observed). This is a technical assessment, not a legal conclusion; no lawyer has reviewed it. Scope: AI-off build only. Turning AI on makes this blocking again.
- security-headers: CSP (with 'unsafe-inline'), HSTS, nosniff, Referrer-Policy, Permissions-Policy and frame-ancestors seen on the local server; recheck on the live URL.
- production-config: Blocking review resolved: the linked Vercel project has no NEXT_PUBLIC_ENABLE_AI in any environment and has NEXT_PUBLIC_CONTACT_EMAIL for Production; local env files are excluded from a CLI source deploy. Still to confirm on the live site: the email value, HTTPS, headers, the Vercel build (project Node 26.x; tested with 24; vercel.json sets the framework) and no added analytics or toolbar.

## Report generator notes

None recorded.

## Deployment readiness

**READY WITH DOCUMENTED LIMITATIONS**
