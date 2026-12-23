import {
    completeDropzones,
    dropzoneHref,
    partialDropzones,
} from "#app/dropzones.ts";
import { removeNullish } from "#app/shared/values.ts";
import type { QueryParams } from "#app/state/query.ts";

export function redirectToDz() {
    const params = new URLSearchParams(window.location.search);
    const redirectName =
        params.get("dz") ?? localStorage.getItem("previous_dz");

    if (params.has("no_redirect")) {
        localStorage.removeItem("previous_dz");
        params.delete("no_redirect");
        history.replaceState(null, "", `?${params}`);
        return;
    }

    const [navigation] = performance.getEntriesByType("navigation");
    const usingBackButton =
        navigation instanceof PerformanceNavigationTiming &&
        navigation.type === "back_forward";

    if (usingBackButton || !redirectName) {
        return;
    }

    let saved: QueryParams[] = [];

    try {
        saved = JSON.parse(localStorage.getItem("saved_dzs") ?? "[]");
    } catch {}

    const savedDz = saved.find((s) => s.name === redirectName);

    if (savedDz) {
        const qs = new URLSearchParams(removeNullish(savedDz));
        window.location.href = `/dz/?${qs}`;
        return;
    }

    const dz = [...completeDropzones, ...partialDropzones].find(
        (dz) => dz.name === redirectName,
    );

    if (dz) {
        window.location.href = dropzoneHref(dz);
        return;
    }
}
