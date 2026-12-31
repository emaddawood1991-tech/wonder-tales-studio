import { upstream, type Capability, type ProviderId } from "./shared.ts";

const NOT_TEXT = /(image|audio|tts|whisper|embed|moderation|realtime|transcribe|dall-e|video|sora|veo|imagen|search|live|computer|robotics|lyria|aqa)/i;

export function classify(provider: ProviderId, ids: string[], capability: Capability): string[] {
  const wanted = ids.filter((id) => {
    if (capability === "image") {
      if (provider === "openai") return /^gpt-image/.test(id);
      return provider === "gemini" && /gemini.*image|nano-banana/i.test(id);
    }
    if (NOT_TEXT.test(id)) return false;
    if (provider === "openai") return /^(gpt-|o\d)/.test(id) && !/instruct|codex/.test(id);
    if (provider === "gemini") return id.startsWith("gemini");
    return id.startsWith("claude");
  });
  return wanted.sort().reverse();
}

/** Listing models costs nothing and proves the key works. */
export async function listModels(provider: ProviderId, key: string): Promise<string[]> {
  if (provider === "openai") {
    const body = (await upstream("https://api.openai.com/v1/models", { headers: { authorization: `Bearer ${key}` } })) as { data?: { id: string }[] };
    return body.data?.map((m) => m.id) ?? [];
  }
  if (provider === "gemini") {
    const body = (await upstream("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", { headers: { "x-goog-api-key": key } })) as { models?: { name: string }[] };
    return body.models?.map((m) => m.name.replace("models/", "")) ?? [];
  }
  const body = (await upstream("https://api.anthropic.com/v1/models?limit=100", { headers: { "x-api-key": key, "anthropic-version": "2023-06-01" } })) as { data?: { id: string }[] };
  return body.data?.map((m) => m.id) ?? [];
}
