# Architecture

A Next.js App Router app. Books live in the browser; the server only forwards AI requests.

| Path | Role |
| --- | --- |
| `templates/` | 25 story templates and sample stories |
| `features/book/` | Project schema (Zod) and page operations |
| `features/story-engine/` | Wizard, review screen, 4-call editorial pipeline |
| `features/humanizer/` | Editorial rules for the refinement call and a local style check |
| `features/character-studio/`, `features/illustration-engine/` | Character profile, prompts, uploads, backdrops |
| `features/book-editor/` | Canvas, pages list, inspector, reading mode |
| `features/pdf-export/` | One canvas renderer used for editor, PNG and PDF; print checks |
| `features/storage/` | IndexedDB |
| `providers/` | OpenAI, Gemini and Anthropic adapters and the request guard |
| `app/api/` | `models`, `generate/text`, `generate/image` |

## Decisions

- **One renderer.** Editor, previews, PNG and PDF call `renderPage`, so layout matches. The browser shapes Arabic and mixed-direction text. The cost is rasterised PDF text.
- **Geometry** is stored as fractions of the 8 in page; font sizes in points.
- **Keys** travel in an `x-provider-key` header to same-origin routes, which call fixed provider hosts. Nothing is logged or stored.
- **Imported projects** are schema-validated and may only reference embedded images or bundled covers.

## Adding a provider

Add it to `providers/shared.ts`, write an adapter in `providers/text` or `providers/image`, extend `listModels`/`classify`, and add it to the `providerId` enum in `providers/api.ts`.
