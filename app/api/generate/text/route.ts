import { z } from "zod";
import { handle, modelName, providerId } from "@/providers/api";
import { generateText } from "@/providers/text";

export const maxDuration = 300;

const input = z.object({ provider: providerId, model: modelName, system: z.string().max(8000), prompt: z.string().max(120_000) });

export async function POST(request: Request) {
  return handle(request, input, async ({ provider, ...args }, key) => ({ text: await generateText(provider, { ...args, key }) }));
}
