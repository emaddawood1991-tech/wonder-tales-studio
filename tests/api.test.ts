import { afterEach, describe, expect, it, vi } from "vitest";
import { z } from "zod";
import { handle, modelName } from "../providers/api.ts";
import { classify } from "../providers/models.ts";
import { upstream } from "../providers/shared.ts";

const req = (body: string, headers: Record<string, string> = {}) =>
  new Request("http://app.test/api", { method: "POST", body, headers: { host: "app.test", "x-provider-key": "sk-test-0123456789", ...headers } });
const run = (r: Request) => handle(r, z.object({ a: z.number() }), async ({ a }) => ({ a }));

afterEach(() => vi.unstubAllGlobals());

describe("proxy guard", () => {
  it("passes a valid same-origin request and forbids caching", async () => {
    const res = await run(req('{"a":1}', { origin: "http://app.test" }));
    expect(await res.json()).toEqual({ a: 1 });
    expect(res.headers.get("cache-control")).toBe("no-store");
  });
  it("refuses other sites, missing keys, bad bodies and oversized bodies", async () => {
    expect((await run(req('{"a":1}', { origin: "http://evil.test" }))).status).toBe(403);
    expect((await run(req('{"a":1}', { "x-provider-key": "" }))).status).toBe(401);
    expect((await run(req("nope"))).status).toBe(400);
    expect((await run(req('{"a":"x"}'))).status).toBe(400);
    expect((await run(req("x".repeat(4_500_000)))).status).toBe(413);
  });
  it("blocks model names that could change the upstream path", () => {
    expect(modelName.safeParse("gemini-2.5-flash").success).toBe(true);
    expect(modelName.safeParse("../files?x=1").success).toBe(false);
  });
  it("never echoes a key from an upstream error", async () => {
    vi.stubGlobal("fetch", async () => new Response(JSON.stringify({ error: { message: "Incorrect key sk-abc123DEF456" } }), { status: 401 }));
    await expect(upstream("https://api.openai.com/v1/models", {})).rejects.toThrow(/rejected this API key.*\[key\]/);
  });
  it("sorts models into text and image capability", () => {
    const ids = ["gpt-5", "gpt-image-1", "tts-1", "text-embedding-3-small"];
    expect(classify("openai", ids, "text")).toEqual(["gpt-5"]);
    expect(classify("openai", ids, "image")).toEqual(["gpt-image-1"]);
    expect(classify("anthropic", ["claude-x"], "image")).toEqual([]);
  });
});
