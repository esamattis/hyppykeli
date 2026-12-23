import { readFile } from "node:fs/promises";
import { transformWithOxc } from "vite";
import { mapQueryKeys } from "../src/map/mapQuery.ts";
export { readMapQuery, writeMapQuery } from "../src/map/mapQuery.ts";

export function mapQuerySnapshot(params, key) {
    const values = mapQueryKeys(key).map((field) => params.get(field));
    if (values.every((value) => value === null)) {
        return null;
    }
    if (values.every((value) => value === "null")) {
        return "null";
    }
    return values.join(",");
}

/** Install the same pure query helpers for browser-side test calculations. */
export async function installMapQueryHelpers(page) {
    const file = "src/map/mapQuery.ts";
    const { code } = await transformWithOxc(
        await readFile(new URL(`../${file}`, import.meta.url), "utf8"),
        file,
        { sourcemap: false },
    );
    const source = `${code.replaceAll("export ", "")}
${mapQuerySnapshot}
Object.assign(globalThis, { readMapQuery, writeMapQuery, mapQuerySnapshot });`;
    await page.addInitScript({ content: source });
    await page.evaluate(source);
}
