import {
    completeDropzones,
    dropzoneHref,
    partialDropzones,
} from "#app/dropzones.ts";
import {
    forgetPreviousDropzone,
    readPreviousDropzone,
} from "#app/state/previousDropzone.ts";
import { removeNullish } from "#app/shared/values.ts";
import { readStoredDropzones } from "#app/state/storedDropzones.ts";

export function redirectToDz() {
    const params = new URLSearchParams(window.location.search);

    const redirectName = params.get("dz") ?? readPreviousDropzone();

    if (params.has("no_redirect")) {
        forgetPreviousDropzone();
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

    const savedDz = readStoredDropzones().find((s) => s.name === redirectName);

    if (savedDz) {
        const qs = new URLSearchParams(removeNullish(savedDz));
        window.location.href = `/dz/?${qs}`;
        return;
    }

    const dz = [...completeDropzones, ...partialDropzones].find(
        (candidate) => candidate.name === redirectName,
    );

    if (dz) {
        window.location.href = dropzoneHref(dz);
    }
}
