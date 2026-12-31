import { z } from "zod";
import { handle, providerId } from "@/providers/api";
import { classify, listModels } from "@/providers/models";

export async function POST(request: Request) {
  return handle(request, z.object({ provider: providerId }), async ({ provider }, key) => {
    const ids = await listModels(provider, key);
    return { text: classify(provider, ids, "text"), image: classify(provider, ids, "image") };
  });
}
