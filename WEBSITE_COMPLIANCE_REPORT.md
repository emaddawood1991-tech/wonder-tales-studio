# Website Compliance Report

**Final status:** NOT READY FOR DEPLOYMENT

<!-- website-compliance:status {"status":"NOT READY FOR DEPLOYMENT","critical":0,"high":0,"blocking":2,"date":"2026-12-31","fingerprint":"32b00a09bd90117af19b4c1dad98567d9db33b047caba6faec4a7ac30feb564b"} -->

> Technical verification only. This is not legal advice and does not certify legal or WCAG compliance.

- **Project name:** Wonder Tales Studio
- **Audit date:** 2026-12-31
- **Website type:** children's storybook creation web app
- **Open critical:** 0 · **Open high:** 0 · **Blocking manual reviews:** 2
- **Source fingerprint:** `32b00a09bd90117a` (any source change makes this report stale)

## Applicable jurisdictions

| Law or regime | Applies | Facts relied on | Verified |
|---|---|---|---|
| GDPR / UK GDPR | unclear - legal review | Children's details and photographs, worldwide audience, operator location unconfirmed | not verified |
| COPPA (US) | unclear - legal review | Children's details and photographs, worldwide audience, operator location unconfirmed | not verified |
| UAE PDPL | unclear - legal review | Children's details and photographs, worldwide audience, operator location unconfirmed | not verified |
| EU AI Act transparency | unclear - legal review | Children's details and photographs, worldwide audience, operator location unconfirmed | not verified |

## Mandatory compliance categories (15)

| # | Category | Result | Summary | Evidence | Fix |
|---|---|---|---|---|---|
| 1 | Privacy Policy | MANUAL REVIEW REQUIRED | Privacy page matches the data flows and shows a contact; legal review outstanding. | audit.mjs rerun: no placeholder or missing-contact findings | - |
| 2 | Terms and Conditions | MANUAL REVIEW REQUIRED | Draft terms exist; need legal review. | app/terms/page.tsx | - |
| 3 | Refund and Cancellation Policy | NOT APPLICABLE | Nothing is sold: no payments, subscriptions or orders. | - | - |
| 4 | Cookie Policy | NOT APPLICABLE | No cookies, analytics or trackers; only IndexedDB and a service worker cache needed for the app. | e2e test asserts no cookies or web storage hold keys; audit found no trackers | - |
| 5 | Cookie consent controls | NOT APPLICABLE | No non-essential storage or trackers to consent to. | - | - |
| 6 | Forms, marketing consent and unsubscribe | NOT APPLICABLE | No marketing forms or email collection. | - | - |
| 7 | Data access, deletion and account deletion | PASS | Books and photographs are local; delete book, remove photographs and delete all work. | tests/e2e/workflow.spec.ts deletes all data and finds no books; app/settings/page.tsx | - |
| 8 | Data retention and minimisation | PASS | Server stores nothing; keys memory-only. | providers/api.ts, components/connections.ts; e2e asserts no key in storage | - |
| 9 | Third-party services and data transfers | MANUAL REVIEW REQUIRED (blocking) | OpenAI, Google, Anthropic (user's key) and Vercel; disclosed in privacy page. Transfers of children's photographs need legal review. | app/privacy/page.tsx | - |
| 10 | Business identification and contact information | PASS | Operator name and contact email shown; no legal entity or address confirmed, and nothing is sold. | audit.mjs rerun: no placeholder or missing-contact findings | - |
| 11 | Consumer protection and pricing transparency | PASS | Free app; user pays their AI provider and is told so; no prices quoted. | app/connections/page.tsx | - |
| 12 | Dark patterns and subscription fairness | NOT APPLICABLE | No pricing, subscriptions, urgency or upsells. | - | - |
| 13 | Reviews, testimonials and claims | PASS | No testimonials or certifications; limits stated (no printer compliance, imperfect consistency). | README.md, ExportPanel.tsx, CharacterStudio.tsx | - |
| 14 | Accessibility (WCAG 2.2 AA) | MANUAL REVIEW REQUIRED | Automated axe checks on 8 pages show no remaining violations; phone reflow tested. No screen-reader or full keyboard pass; exported PDFs are images and not accessible. | compliance-evidence/audit.md; e2e phone test | - |
| 15 | Jurisdiction and industry-specific requirements | MANUAL REVIEW REQUIRED (blocking) | Children's data and photographs: COPPA, GDPR/UK GDPR, UAE PDPL applicability needs a lawyer and the operator's location. | not verified | - |

## Additional security and quality checks

| Check | Result | Summary | Evidence | Fix |
|---|---|---|---|---|
| security-headers | MANUAL REVIEW REQUIRED | Present on the local production server; recheck on the deployed URL. | curl -I: CSP, nosniff, Referrer-Policy, Permissions-Policy, HSTS | - |
| secrets | PASS | No API keys in source. | grep for OpenAI, Google and Anthropic key patterns outside node_modules and .next: no files | - |
| dependencies | PASS | No known vulnerabilities in runtime dependencies. | npm audit --omit=dev: 0 vulnerabilities | - |
| forms | PASS | Inputs are labelled, uploads type and size checked, API bodies validated. | tests/api.test.ts; features/illustration-engine/images.ts | - |
| authentication | NOT APPLICABLE | No accounts or sign-in. | - | - |
| payments | NOT APPLICABLE | The app takes no payments. | - | - |
| mobile | PASS | No sideways scrolling at 360 px on the main screens. | e2e phone-width test passed | - |
| links | MANUAL REVIEW REQUIRED | External provider links were not checked. | - | - |
| console | PASS | No page errors in browser tests; service worker registers without console errors. | tests/e2e/workflow.spec.ts, 5 passed | - |
| unsubscribe | NOT APPLICABLE | No email or messaging of any kind. | - | - |
| account-deletion | NOT APPLICABLE | There are no accounts; local data deletion is covered in category 7. | - | - |
| production-config | MANUAL REVIEW REQUIRED | Not deployed; set NEXT_PUBLIC_CONTACT_EMAIL in Vercel. | - | - |
| tests-build | PASS | Lint, types, unit, build and browser tests pass. | 18 unit, 5 browser tests; next build succeeded | - |

## Test evidence

| Test | Command or method | Observed result | When |
|---|---|---|---|
| unit | npm test | 18 passed | after fix |
| browser | npx playwright test | 5 passed | after fix |
| dependencies | npm audit --omit=dev | 0 vulnerabilities | after fix |
| audit | audit.mjs --url http://localhost:3411 | 2 manual-review items only | after fix |

## Identified problems

| ID | Severity | Problem | Evidence | Status |
|---|---|---|---|---|
| F-01 | HIGH | No contact email for the operator | [REQUIRED: contact email] visible on every page footer, /privacy and /terms | fixed |
| F-02 | MEDIUM | Rights to redistribute the cover artwork | public/covers cropped from an image supplied in chat | fixed |
| F-03 | HIGH | Story buttons' accessible names did not contain their visible text | axe label-content-name-mismatch, 25 nodes on / | fixed |

## Implemented fixes

| ID | Fix | Retest evidence |
|---|---|---|
| F-01 | Owner chose a contact email; set in .env.production.local | audit.mjs rerun after rebuild: only security-headers and consent-banner manual items remain |
| F-02 | Owner confirmed ownership in chat on 31 Dec 2026 | Owner's statement recorded in README.md |
| F-03 | Visible text plus screen-reader suffix | audit.mjs rerun: rule no longer reported |

## Remaining risks

- No live call to any AI provider
- AI responses faked in browser tests
- Not deployed
- pre-launch-auditor not run: no release attempted

## Requires manual or legal review

- Legal review of privacy and terms
- Screen-reader and keyboard pass
- Child-safety review of real AI output
- Printer proof
- Privacy Policy: Privacy page matches the data flows and shows a contact; legal review outstanding.
- Terms and Conditions: Draft terms exist; need legal review.
- Third-party services and data transfers: OpenAI, Google, Anthropic (user's key) and Vercel; disclosed in privacy page. Transfers of children's photographs need legal review.
- Accessibility (WCAG 2.2 AA): Automated axe checks on 8 pages show no remaining violations; phone reflow tested. No screen-reader or full keyboard pass; exported PDFs are images and not accessible.
- Jurisdiction and industry-specific requirements: Children's data and photographs: COPPA, GDPR/UK GDPR, UAE PDPL applicability needs a lawyer and the operator's location.
- security-headers: Present on the local production server; recheck on the deployed URL.
- links: External provider links were not checked.
- production-config: Not deployed; set NEXT_PUBLIC_CONTACT_EMAIL in Vercel.

## Report generator notes

None recorded.

## Deployment readiness

**NOT READY FOR DEPLOYMENT**
