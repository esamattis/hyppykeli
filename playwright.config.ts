import { defineConfig, devices } from "@playwright/test";

const DEV_URL = "http://127.0.0.1:8491";
const PRODUCTION_URL = "http://127.0.0.1:8492";
// Lets the tests run while the normal dev server of this checkout is running.
const SERVER_ENV = { VITE_CACHE_DIR: "node_modules/.vite-playwright" };
const PRODUCTION_TESTS = "**/production.spec.ts";

export default defineConfig({
    testDir: "./tests",
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    use: {
        headless: true,
        baseURL: DEV_URL,
        locale: "fi-FI",
        trace: "off",
    },
    projects: [
        {
            name: "desktop",
            testIgnore: PRODUCTION_TESTS,
            use: { ...devices["Desktop Chrome"] },
        },
        {
            name: "mobile",
            // These calculations run in Node and do not depend on the device.
            testIgnore: [
                PRODUCTION_TESTS,
                "**/automatic-placement.spec.ts",
                "**/canopy.spec.ts",
                "**/jump-run.spec.ts",
                "**/metar.spec.ts",
            ],
            use: { ...devices["Pixel 7"] },
        },
        {
            // Prerendering and code splitting only exist in the built site.
            name: "production",
            testMatch: PRODUCTION_TESTS,
            use: { ...devices["Desktop Chrome"], baseURL: PRODUCTION_URL },
        },
    ],
    // Tests import application modules from the dev server's /src URLs.
    webServer: [
        {
            command: "vite --host 127.0.0.1 --port 8491 --strictPort",
            url: DEV_URL,
            env: SERVER_ENV,
            reuseExistingServer: !process.env.CI,
        },
        {
            command:
                "vite build --logLevel warn && vite preview --host 127.0.0.1 --port 8492 --strictPort",
            url: PRODUCTION_URL,
            env: SERVER_ENV,
            reuseExistingServer: !process.env.CI,
        },
    ],
});
