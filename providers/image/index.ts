import { ProviderError, splitDataUrl, upstream, type ProviderId } from "../shared.ts";

type Args = { key: string; model: string; prompt: string; references: string[] };

async function openai({ key, model, prompt, references }: Args) {
  const auth = { authorization: `Bearer ${key}` };
  let init: RequestInit;
  let url = "https://api.openai.com/v1/images/generations";
  // JPEG keeps the reply small enough for serverless limits.
  if (references.length) {
    url = "https://api.openai.com/v1/images/edits";
    const form = new FormData();
    form.set("model", model);
    form.set("prompt", prompt);
    form.set("size", "1024x1024");
    form.set("output_format", "jpeg");
    references.forEach((ref, i) => {
      const { mime, data } = splitDataUrl(ref);
      form.append("image[]", new Blob([Buffer.from(data, "base64")], { type: mime }), `reference-${i}.${mime.split("/")[1]}`);
    });
    init = { method: "POST", headers: auth, body: form };
  } else {
    init = {
      method: "POST", headers: { ...auth, "content-type": "application/json" },
      body: JSON.stringify({ model, prompt, size: "1024x1024", output_format: "jpeg" }),
    };
  }
  const body = (await upstream(url, init)) as { data?: { b64_json?: string }[] };
  const b64 = body.data?.[0]?.b64_json;
  return b64 ? `data:image/jpeg;base64,${b64}` : "";
}

async function gemini({ key, model, prompt, references }: Args) {
  const parts = [
    ...references.map((ref) => {
      const { mime, data } = splitDataUrl(ref);
      return { inlineData: { mimeType: mime, data } };
    }),
    { text: prompt },
  ];
  const body = (await upstream(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
    method: "POST",
    headers: { "x-goog-api-key": key, "content-type": "application/json" },
    body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseModalities: ["TEXT", "IMAGE"] } }),
  })) as { candidates?: { content?: { parts?: { inlineData?: { mimeType: string; data: string } }[] } }[] };
  const img = body.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  return img ? `data:${img.mimeType};base64,${img.data}` : "";
}

export async function generateImage(provider: ProviderId, args: Args): Promise<string> {
  if (provider === "anthropic") throw new ProviderError("Claude does not generate images. Choose an image provider.", 400);
  const out = await (provider === "openai" ? openai(args) : gemini(args));
  if (!out) throw new ProviderError("No image came back, possibly because a safety filter blocked it.", 422);
  return out;
}
