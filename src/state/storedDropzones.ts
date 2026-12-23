import { z } from "zod/mini";
import { parseElements } from "#app/shared/values.ts";
import type { QueryParams } from "#app/state/query.ts";

// A saved dropzone is whatever query string was saved, so every key is kept in
// its place. Numbers and booleans read the same in a URL as strings; a value
// that is none of these is left out.
const paramValueSchema = z.catch(
    z.optional(
        z.pipe(
            z.union([z.string(), z.number(), z.boolean()]),
            z.transform(String),
        ),
    ),
    undefined,
);

const savedDropzoneSchema = z.record(z.string(), paramValueSchema);

const storedDropzonesSchema = z.array(z.unknown());

/** The dropzones in localStorage, or none when they cannot be read. */
export function readStoredDropzones(): QueryParams[] {
    try {
        const stored = window.localStorage.getItem("saved_dzs") ?? "[]";
        const entries = storedDropzonesSchema.parse(JSON.parse(stored));
        return parseElements(entries, savedDropzoneSchema, "saved dropzones");
    } catch (error) {
        console.warn("Saved dropzones cannot be read", error);
        return [];
    }
}
