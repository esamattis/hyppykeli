import { runnerImport, type Plugin } from "vite";

const PLACEHOLDER = "<!--landing-page-->";
const MODULE = "/src/landing/prerender.tsx";

type PrerenderModule = typeof import("../src/landing/prerender.tsx");

/** Markup needs no styles, and runnerImport cannot process them. */
const ignoreStyles: Plugin = {
    name: "hyppykeli:ignore-styles",
    enforce: "pre",
    resolveId(id) {
        if (id.endsWith(".css")) {
            return "\0empty-styles";
        }
    },
    load(id) {
        if (id === "\0empty-styles") {
            return "";
        }
    },
};

/**
 * Render the landing page component into index.html, both in the dev server
 * and in the build, so its content is readable without running JavaScript.
 */
export function prerenderLanding(): Plugin {
    return {
        name: "hyppykeli:prerender-landing",
        transformIndexHtml: {
            order: "pre",
            async handler(html, { server }) {
                if (!html.includes(PLACEHOLDER)) {
                    return;
                }

                const markup = await (server
                    ? server.ssrLoadModule(MODULE).then(render)
                    : runnerImport(`.${MODULE}`, {
                          plugins: [ignoreStyles],
                      }).then(({ module }) => render(module)));

                return html.replace(PLACEHOLDER, () => markup);
            },
        },
    };
}

function isPrerenderModule(module: unknown): module is PrerenderModule {
    return (
        typeof module === "object" &&
        module !== null &&
        "prerender" in module &&
        typeof module.prerender === "function"
    );
}

function render(module: unknown) {
    if (!isPrerenderModule(module)) {
        throw new Error(`${MODULE} does not export prerender()`);
    }

    return module.prerender();
}
