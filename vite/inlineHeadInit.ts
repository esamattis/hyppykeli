import { readFile } from "node:fs/promises";
import { minify, transformWithOxc, type Plugin } from "vite";

const PLACEHOLDER = "<!--head-init-->";
const SOURCE = "src/headInit.ts";

/**
 * Inline src/headInit.ts as a classic script. It has to run before the
 * first paint, which module scripts cannot do.
 */
export function inlineHeadInit(): Plugin {
    return {
        name: "hyppykeli:inline-head-init",
        transformIndexHtml: {
            order: "pre",
            async handler(html) {
                if (!html.includes(PLACEHOLDER)) {
                    return;
                }

                const { code } = await transformWithOxc(
                    await readFile(SOURCE, "utf8"),
                    SOURCE,
                    { sourcemap: false },
                );

                const script = await minify(SOURCE, code);
                return html.replace(
                    PLACEHOLDER,
                    () => `<script>${script.code}</script>`,
                );
            },
        },
    };
}
