import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  timeout: 120_000,
  use: {
    baseURL: "http://localhost:3410",
    // Uses the installed Chrome locally; CI installs Playwright's Chromium.
    channel: process.env.CI ? undefined : "chrome",
    acceptDownloads: true,
    actionTimeout: 20_000,
  },
  webServer: { command: "npm run start -- -p 3410", url: "http://localhost:3410", reuseExistingServer: !process.env.CI },
});
