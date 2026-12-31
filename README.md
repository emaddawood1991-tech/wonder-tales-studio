# Wonder Tales Studio

Personalised, illustrated children's storybooks, made in the browser. Created by Dawoud Labs. MIT licence.

Pick one of 25 original adventures (or write your own), personalise it, edit every page and export an 8 × 8 in PDF. Sample stories work with no AI account. To have new stories written or pictures drawn, you connect your own OpenAI, Google Gemini or Anthropic key.

## What works, and what to know first

| Area | Notes |
| --- | --- |
| Stories | 25 templates, each with a 10-page English sample story (12-page books). 24 and 32 pages need an AI provider or your own writing. |
| Languages | AI writing and translation for English, Arabic, French, German, Spanish and Russian, with right-to-left Arabic pages. The app's own menus are in English only. |
| Pictures | Library covers, your uploads, or AI generation. Pages without a picture get a simple code-drawn backdrop, not a character illustration. |
| Character consistency | A reference sheet is sent with each picture. Faces can still drift; check and regenerate. |
| Print | 8 × 8 in, optional bleed, 150 or 300 DPI. No spine or wrap cover. Not certified for any printer. |
| PDF text | Pages are images, so PDF text is not selectable or screen-reader accessible. |
| Resolution | Most image models return about 1024 px (roughly 128 DPI across 8 in). Export warns below 250 DPI. The bundled covers are 480 px previews and will warn. |

## Install and run

Needs Node.js 22 or newer.

```bash
npm install
npm run dev          # http://localhost:3000
```

Checks: `npm run lint`, `npm run typecheck`, `npm test`, `npm run build && npm run test:e2e` (uses your installed Chrome).

## Connecting AI

AI and photo upload are **off by default**. Set `NEXT_PUBLIC_ENABLE_AI=true` (for local use, in `.env.local`) and rebuild.

Open **AI Connections**, paste a key and press **Test connection**. The app lists the models your key can use; pick one for stories and one for pictures. Keys are held in memory only, so reload means re-entering them. Claude writes stories but does not draw.

A story is 4 text requests. A character sheet or a page picture is 1 image request each. Prices are set by your provider; set a spending limit there.

## Deploy to Vercel

1. Import the repository in Vercel (framework: Next.js, no build changes).
2. Set `NEXT_PUBLIC_CONTACT_EMAIL` (see `.env.example`).
3. Leave `NEXT_PUBLIC_ENABLE_AI` unset unless you have reviewed your privacy duties for children's details and photographs.
4. Deploy. With AI on, test a connection and one picture with your own key.

Generation routes allow up to 300 seconds. No database or server secrets are needed. Anyone who can reach the site can use the proxy with their own key; consider Vercel Firewall rate limiting on `/api/*`.

The footer is adapted from [doodle-crew-footer](https://21st.dev/@kedhareswer/components/doodle-crew-footer) by Kedhareswer Naidu (@kedhareswer), MIT: see `components/ui/doodle/LICENSE`.

## Troubleshooting

- **"The provider rejected this API key"**: check the key, billing, and that your account has access to the model. Some image models need organisation verification.
- **Picture blocked**: provider safety filters can refuse photographs of children. Remove the photographs and describe the character instead.
- **"The model returned N pages instead of M"**: retry or choose a larger model.
- **Cannot save**: private browsing or full storage blocks IndexedDB.
- **Arabic looks wrong in another tool**: export PDF from the app; text is drawn by your browser.

See also [docs/architecture.md](docs/architecture.md), [CONTRIBUTING.md](CONTRIBUTING.md) and [SECURITY.md](SECURITY.md).

The cover artwork in `public/covers` was supplied by the project owner, who confirms the right to release it with this project.
