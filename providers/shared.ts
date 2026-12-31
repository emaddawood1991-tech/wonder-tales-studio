export type ProviderId = "openai" | "gemini" | "anthropic";
export type Capability = "text" | "image";

export const PROVIDERS: Record<ProviderId, { label: string; capabilities: Capability[]; keyUrl: string; pricingUrl: string; terms: string }> = {
  openai: { label: "OpenAI", capabilities: ["text", "image"], keyUrl: "https://platform.openai.com/api-keys", pricingUrl: "https://openai.com/api/pricing/", terms: "https://openai.com/policies/" },
  gemini: { label: "Google Gemini", capabilities: ["text", "image"], keyUrl: "https://aistudio.google.com/apikey", pricingUrl: "https://ai.google.dev/gemini-api/docs/pricing", terms: "https://ai.google.dev/gemini-api/terms" },
  anthropic: { label: "Anthropic Claude", capabilities: ["text"], keyUrl: "https://console.anthropic.com/settings/keys", pricingUrl: "https://www.anthropic.com/pricing#api", terms: "https://www.anthropic.com/legal/commercial-terms" },
};

export class ProviderError extends Error {
  constructor(message: string, public status = 502) {
    super(message);
  }
}

/** Upstream error bodies can echo request content, so only a short, key-free message is passed on. */
export async function upstream(url: string, init: RequestInit): Promise<Record<string, unknown>> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, signal: AbortSignal.timeout(280_000), cache: "no-store" });
  } catch {
    throw new ProviderError("The AI provider did not respond in time. Please retry.", 504);
  }
  const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
  if (!res.ok) {
    const hint =
      res.status === 401 || res.status === 403 ? "The provider rejected this API key or its permissions."
      : res.status === 429 ? "The provider's rate or spending limit was reached."
      : res.status === 404 ? "That model is not available to this key."
      : "The provider returned an error.";
    const detail = (body.error?.message ?? "").replace(/(sk-|AIza)[A-Za-z0-9_\-*]+/g, "[key]").slice(0, 200);
    throw new ProviderError(`${hint} ${detail}`.trim(), res.status >= 500 ? 502 : res.status);
  }
  return body as Record<string, unknown>;
}

export const splitDataUrl = (url: string) => {
  const [head, data] = url.split(",", 2);
  return { mime: head.slice(5, head.indexOf(";")), data };
};
