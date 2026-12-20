import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "@playwright/test";

// Keep macOS Firefox test data separate from the user's protected profile.
const home = resolve(".astro/firefox-home");
if (process.platform === "darwin") mkdirSync(home, { recursive: true });
const firefoxEnv =
  process.platform === "darwin"
    ? { ...process.env, HOME: home, CFFIXED_USER_HOME: home }
    : undefined;

const baseURL = "http://127.0.0.1:4329";
export default defineConfig({
  testDir: "./tests",
  reporter: "list",
  workers: 3,
  forbidOnly: !!process.env.CI,
  use: {
    baseURL,
    viewport: { width: 1440, height: 900 },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    { name: "chromium", use: { browserName: "chromium", channel: process.env.PW_CHANNEL } },
    {
      name: "firefox",
      testIgnore: "**/chromium.spec.ts",
      use: { browserName: "firefox", launchOptions: { env: firefoxEnv } },
    },
    { name: "webkit", testIgnore: "**/chromium.spec.ts", use: { browserName: "webkit" } },
  ],
  webServer: {
    command: "npm run preview -- --host 127.0.0.1 --port 4329 --ignore-lock",
    url: baseURL,
    timeout: 20000,
  },
});
