import { z } from "zod";
import { ProviderError } from "./shared.ts";
import { AI_ENABLED } from "../features/flags.ts";

export const providerId = z.enum(["openai", "gemini", "anthropic"]);
// The model name goes into an upstream URL, so path characters are refused.
export const modelName = z.string().regex(/^[A-Za-z0-9][A-Za-z0-9._\-]{1,79}$/);
export const referenceImage = z.string().max(1_600_000).regex(/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/);

const MAX_BODY = 4_400_000;

/**
 * Shared guard for the proxy routes: same-origin only, size cap, validated input,
 * key taken from a header and never logged or stored.
 */
export async function handle<T>(request: Request, schema: z.ZodType<T>, run: (input: T, key: string) => Promise<unknown>): Promise<Response> {
  const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { "cache-control": "no-store" } });
  if (!AI_ENABLED) return json({ error: "AI features are switched off on this site." }, 403);
  try {
    const origin = request.headers.get("origin");
    const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
    if (request.headers.get("sec-fetch-site") === "cross-site" || (origin && new URL(origin).host !== host)) {
      return json({ error: "Cross-site requests are not allowed." }, 403);
    }
    const key = request.headers.get("x-provider-key")?.trim() ?? "";
    if (key.length < 10 || key.length > 300 || /[^\x21-\x7e]/.test(key)) return json({ error: "Enter a valid API key in AI Connections." }, 401);
    const raw = await request.text();
    if (raw.length > MAX_BODY) return json({ error: "The request is too large. Use fewer or smaller photographs." }, 413);
    let body: unknown;
    try {
      body = JSON.parse(raw);
    } catch {
      return json({ error: "Invalid request." }, 400);
    }
    const input = schema.safeParse(body);
    if (!input.success) return json({ error: "Invalid request." }, 400);
    const result = await run(input.data, key);
    // Streamed so that a large generated image is not cut off by buffered response limits.
    return new Response(new Blob([JSON.stringify(result)]).stream(), { headers: { "content-type": "application/json", "cache-control": "no-store" } });
  } catch (error) {
    if (error instanceof ProviderError) return json({ error: error.message }, error.status);
    return json({ error: "Something went wrong while contacting the provider." }, 500);
  }
}
