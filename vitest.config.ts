import { defineConfig } from "vitest/config";

export default defineConfig({ test: { include: ["tests/*.test.ts"], env: { NEXT_PUBLIC_ENABLE_AI: "true" } } });
