import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/playwright",
  timeout: 60 * 1000,
  expect: {
    timeout: 10 * 1000,
  },
  use: {
    baseURL: process.env.BASE_URL || "http://localhost:3000",
    headless: true,
    actionTimeout: 15 * 1000,
  },
  reporter: [["list"]],
});
