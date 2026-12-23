import { signal } from "@preact/signals";
import { QUERY_PARAMS, type QueryParams } from "#app/state/query.ts";

export const SAVED_DZs = signal<QueryParams[]>(
    (() => {
        try {
            return JSON.parse(window.localStorage.getItem("saved_dzs") ?? "[]");
        } catch {
            return [];
        }
    })(),
);

export function saveCurrentDz(name: string | null | undefined) {
    name = name ?? undefined;
    let qp = QUERY_PARAMS.value;
    const saved = SAVED_DZs.peek();
    const index = saved.findIndex((dz) => dz.name == name);

    qp = { ...qp, name, save: undefined };

    const updated =
        index === -1
            ? [...saved, qp]
            : saved.map((dz, i) => (i === index ? qp : dz));

    window.localStorage.setItem("saved_dzs", JSON.stringify(updated));
    SAVED_DZs.value = updated;
}

export function removeSavedDz(name: string) {
    const filtered = SAVED_DZs.value.filter((dz) => dz.name !== name);
    window.localStorage.setItem("saved_dzs", JSON.stringify(filtered));
    SAVED_DZs.value = filtered;
}
