import preact from "@preact/preset-vite";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "vite";
import { inlineHeadInit } from "./vite/inlineHeadInit.ts";
import { prerenderLanding } from "./vite/prerenderLanding.ts";
import { sharedHtml } from "./vite/sharedHtml.ts";

export default defineConfig({
    // Two real pages; unknown paths must not fall back to the landing page.
    appType: "mpa",
    // Tests set their own directory, because Vite allows only one dev server per
    // project and cache directory. Undefined means the default.
    cacheDir: process.env.VITE_CACHE_DIR,
    // Hostname of the local reverse proxy in front of the dev and preview servers;
    // preview uses the same list.
    server: { allowedHosts: ["hyppykeli.lab.esamatti.fi"] },
    plugins: [
        preact(),
        tailwindcss(),
        sharedHtml(),
        inlineHeadInit(),
        prerenderLanding(),
    ],
    build: {
        // Keep hashed files apart from the fixed names in public/assets.
        assetsDir: "static",
        // Readable stack traces and sources in the browser DevTools.
        sourcemap: true,
        rolldownOptions: {
            input: { landing: "index.html", dz: "dz/index.html" },
        },
    },
});
