import { readFile } from "node:fs/promises";
import type { Plugin } from "vite";

const PARTIALS = [
    { placeholder: "<!--shared-icons-->", source: "vite/partials/icons.html" },
    {
        placeholder: "<!--shared-analytics-->",
        source: "vite/partials/analytics.html",
    },
];

/** Insert the markup that index.html and dz/index.html have in common. */
export function sharedHtml(): Plugin {
    return {
        name: "hyppykeli:shared-html",
        transformIndexHtml: {
            // Before Vite processes the URLs of the inserted elements.
            order: "pre",
            async handler(html) {
                let result = html;

                for (const { placeholder, source } of PARTIALS) {
                    const partial = await readFile(source, "utf8");
                    result = result.replace(placeholder, () => partial.trim());
                }

                return result;
            },
        },
    };
}
