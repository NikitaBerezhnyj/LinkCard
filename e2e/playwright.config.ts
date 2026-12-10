import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests",
  expect: { timeout: 15_000 },
  use: {
    ...devices["Desktop Chrome"],
    baseURL: "http://localhost",
    permissions: ["clipboard-read", "clipboard-write"],
    trace: "retain-on-failure",
    // The tests find things by their English names.
    storageState: {
      cookies: [
        {
          name: "NEXT_LOCALE",
          value: "en",
          domain: "localhost",
          path: "/",
          expires: -1,
          httpOnly: false,
          secure: false,
          sameSite: "Lax"
        }
      ],
      origins: []
    }
  }
});
