# Security

Report vulnerabilities privately through GitHub's "Report a vulnerability" on this repository. If that button is not available, use the contact address on the hosted site. Do not post details in a public issue.

Design: no accounts or server storage; user keys are held in memory and forwarded only to OpenAI, Google or Anthropic; same-origin checks, size limits and input validation on API routes; content security policy and related headers. Scripts allow `'unsafe-inline'` because Next.js bootstraps with inline scripts.
