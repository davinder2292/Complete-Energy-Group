import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "tests/e2e",
  use: { baseURL: "http://127.0.0.1:3456" },
  webServer: {
    command: "php -S 127.0.0.1:3456 -t out",
    url: "http://127.0.0.1:3456",
    reuseExistingServer: true,
    timeout: 30000,
  },
});
