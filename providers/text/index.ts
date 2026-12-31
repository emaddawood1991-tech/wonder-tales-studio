import { ProviderError, upstream, type ProviderId } from "../shared.ts";

type Args = { key: string; model: string; system: string; prompt: string };

async function openai({ key, model, system, prompt }: Args) {
  const headers = { authorization: `Bearer ${key}`, "content-type": "application/json" };
  const body = (await upstream("https://api.openai.com/v1/chat/completions", {
    method: "POST", headers,
    body: JSON.stringify({ model, messages: [{ role: "system", content: system }, { role: "user", content: prompt }] }),
  })) as { choices?: { message?: { content?: string } }[] };
  const out = body.choices?.[0]?.message?.content ?? "";
  // Moderation is free with any OpenAI key and runs on what will be shown to a child.
  const check = (await upstream("https://api.openai.com/v1/moderations", {
    method: "POST", headers, body: JSON.stringify({ model: "omni-moderation-latest", input: out }),
  })) as { results?: { flagged?: boolean }[] };
  if (check.results?.[0]?.flagged) throw new ProviderError("The generated text was flagged as unsuitable for children and was discarded.", 422);
  return out;
}

async function gemini({ key, model, system, prompt }: Args) {
  const body = (await upstream(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: system }] },
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      safetySettings: ["HARASSMENT", "HATE_SPEECH", "SEXUALLY_EXPLICIT", "DANGEROUS_CONTENT"].map((c) => ({
        category: `HARM_CATEGORY_${c}`, threshold: "BLOCK_LOW_AND_ABOVE",
      })),
    }),
  })) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
  return body.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
}

async function anthropic({ key, model, system, prompt }: Args) {
  const body = (await upstream("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "x-api-key": key, "anthropic-version": "2023-06-01", "content-type": "application/json" },
    body: JSON.stringify({ model, max_tokens: 16000, system, messages: [{ role: "user", content: prompt }] }),
  })) as { content?: { type: string; text?: string }[] };
  return body.content?.filter((c) => c.type === "text").map((c) => c.text).join("") ?? "";
}

const adapters: Record<ProviderId, (a: Args) => Promise<string>> = { openai, gemini, anthropic };

export async function generateText(provider: ProviderId, args: Args): Promise<string> {
  const out = await adapters[provider](args);
  if (!out.trim()) throw new ProviderError("The model returned nothing, possibly because a safety filter blocked it.", 422);
  return out;
}
