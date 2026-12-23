import { signal } from "@preact/signals";
import { parseCoordinates } from "#app/shared/coordinates.ts";
import type { GeographicPosition } from "#app/shared/coordinates.ts";
import type { Signal } from "@preact/signals";

export const MAP_FOCUS_REQUEST: Signal<GeographicPosition | null> =
    signal(null);

let requestId = 0;

export function prefersReducedMotion() {
    return matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Wait for smooth scrolling, including browsers without scrollend and the
 * case where the map is already in view and no scroll event fires.
 */
function scrollToMap(target: Element, behavior: ScrollBehavior): Promise<void> {
    return new Promise((resolve) => {
        let frame = 0;
        let lastY = window.scrollY;
        let lastMovement = performance.now();

        const finish = () => {
            cancelAnimationFrame(frame);
            document.removeEventListener("scrollend", finish);
            resolve();
        };

        const check = () => {
            if (window.scrollY !== lastY) {
                lastY = window.scrollY;
                lastMovement = performance.now();
            }

            if (performance.now() - lastMovement >= 120) {
                finish();
            } else {
                frame = requestAnimationFrame(check);
            }
        };

        document.addEventListener("scrollend", finish);
        target.scrollIntoView({ behavior, block: "center" });
        frame = requestAnimationFrame(check);
    });
}

export async function focusMapAt(
    coordinates: string | null,
    { scroll = true }: { scroll?: boolean } = {},
) {
    const [latitude, longitude] = coordinates?.split(",") ?? [];
    const position = parseCoordinates(latitude, longitude);
    if (!position) {
        return;
    }

    const currentRequest = ++requestId;

    const target =
        document.querySelector("#dropzone-map .dz-map") ??
        document.getElementById("dropzone-map");
    if (scroll && target && !target.closest(".full-window")) {
        const behavior = prefersReducedMotion() ? "instant" : "smooth";
        await scrollToMap(target, behavior);
    }

    if (currentRequest === requestId) {
        MAP_FOCUS_REQUEST.value = position;
    }
}
