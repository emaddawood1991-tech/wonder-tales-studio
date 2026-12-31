import { z } from "zod";
import { handle, modelName, providerId, referenceImage } from "@/providers/api";
import { generateImage } from "@/providers/image";

export const maxDuration = 300;

const input = z.object({ provider: providerId, model: modelName, prompt: z.string().max(12_000), references: z.array(referenceImage).max(4) });

export async function POST(request: Request) {
  return handle(request, input, async ({ provider, ...args }, key) => ({ image: await generateImage(provider, { ...args, key }) }));
}
