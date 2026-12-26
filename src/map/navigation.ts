import { signal } from "@preact/signals";
import { parseCoordinates } from "#app/shared/coordinates.ts";
import type { GeographicPosition } from "#app/shared/coordinates.ts";
import type { Signal } from "@preact/signals";

export const MAP_FOCUS_REQUEST: Signal<GeographicPosition | null> =
    signal(null);

export function prefersReducedMotion() {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Ask the map to fly to the coordinates. */
export function focusMapAt(coordinates: string | null) {
    const [latitude, longitude] = coordinates?.split(",") ?? [];
    const position = parseCoordinates(latitude, longitude);
    if (position) {
        MAP_FOCUS_REQUEST.value = position;
    }
}
