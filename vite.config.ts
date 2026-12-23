import preact from "@preact/preset-vite";
import { defineConfig } from "vite";
import { inlineHeadInit } from "./vite/inlineHeadInit.ts";
import { prerenderLanding } from "./vite/prerenderLanding.ts";

export default defineConfig({
    // Two real pages; unknown paths must not fall back to the landing page.
    appType: "mpa",
    // Hostname of the local reverse proxy in front of the dev server.
    server: { allowedHosts: ["hyppykeli.lab.esamatti.fi"] },
    plugins: [preact(), inlineHeadInit(), prerenderLanding()],
    build: {
        // Keep hashed files apart from the fixed names in public/assets.
        assetsDir: "static",
        rolldownOptions: {
            input: { landing: "index.html", dz: "dz/index.html" },
        },
    },
});
