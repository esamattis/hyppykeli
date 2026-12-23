import { holdAnimations } from "#app/state/animations.ts";
import { getTheme } from "#app/styles/tokens.ts";
import { circleMarker, map } from "leaflet";
import type {
    LatLngExpression,
    LatLngTuple,
    Map as LeafletMap,
    Point,
} from "leaflet";

/** Parse the "lat,lon" of the forecast, if it is a position on the globe. */
export function parseMapLocation(coordinates: string): LatLngTuple | null {
    const [lat, lon] = coordinates.split(",").map(Number);
    if (
        lat === undefined ||
        lon === undefined ||
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        Math.abs(lat) > 90 ||
        Math.abs(lon) > 180
    ) {
        return null;
    }

    return [lat, lon];
}

export function createLeafletMap(
    container: HTMLElement,
    center: LatLngExpression,
    zoom: number,
) {
    return map(container, {
        zoomControl: false,
        scrollWheelZoom: false,
        touchZoom: true,
        bounceAtZoomLimits: false,
        zoomSnap: 0,
        tapHold: false,
    }).setView(center, zoom);
}

/**
 * Report when the user has panned the map far enough to hide the controls, and
 * when they can be restored. Returns a function that stops tracking.
 */
export function trackMapDrag(
    leafletMap: LeafletMap,
    onDraggingChange: (dragging: boolean) => void,
) {
    let restoreControls: ReturnType<typeof setTimeout> | undefined;
    let mapDragActive = false;
    let mapDragMoved = false;
    let dragOrigin: Point | null = null;

    const startMapDrag = () => {
        clearTimeout(restoreControls);
        mapDragActive = true;
        mapDragMoved = false;
        dragOrigin = leafletMap.project(leafletMap.getCenter());
    };

    const followMapDrag = () => {
        if (!dragOrigin || mapDragMoved) {
            return;
        }

        // Measure map movement in screen pixels so the threshold stays
        // consistent at every zoom level and on mouse and touch devices.
        const distance = leafletMap
            .project(leafletMap.getCenter())
            .distanceTo(dragOrigin);

        if (distance >= 20) {
            mapDragMoved = true;
            onDraggingChange(true);
        }
    };

    const finishMapPan = () => {
        if (!mapDragActive) {
            return;
        }

        mapDragActive = false;
        dragOrigin = null;
        restoreControls = setTimeout(() => onDraggingChange(false), 300);
    };

    leafletMap.on("dragstart", startMapDrag);
    leafletMap.on("drag", followMapDrag);
    // moveend includes inertial panning after the pointer is released.
    leafletMap.on("moveend", finishMapPan);

    return () => {
        clearTimeout(restoreControls);
        leafletMap.off("dragstart", startMapDrag);
        leafletMap.off("drag", followMapDrag);
        leafletMap.off("moveend", finishMapPan);
    };
}

/**
 * Leaflet drops wheel zoom requests during its zoom animation. Tiny fractional
 * steps therefore feel slow; use its default wheel steps, while keeping
 * fractional zoom for smooth two-finger pan and pinch.
 */
export function switchZoomSteps(
    leafletMap: LeafletMap,
    container: HTMLElement,
) {
    let touchZoomActive = false;

    const useWheelZoomSteps = () => {
        leafletMap.options.zoomSnap = 1;
    };

    const useTouchZoomSteps = (event: TouchEvent) => {
        touchZoomActive = event.touches.length === 2;
        leafletMap.options.zoomSnap = 0;
    };

    const finishTouchZoom = (event: TouchEvent) => {
        touchZoomActive = event.touches.length === 2;
    };

    container.addEventListener("wheel", useWheelZoomSteps, {
        capture: true,
        passive: true,
    });

    container.addEventListener("touchstart", useTouchZoomSteps, {
        capture: true,
        passive: true,
    });

    container.addEventListener("touchend", finishTouchZoom, true);
    container.addEventListener("touchcancel", finishTouchZoom, true);

    return {
        isTouchZooming: () => touchZoomActive,
        detach() {
            container.removeEventListener("wheel", useWheelZoomSteps, true);

            container.removeEventListener(
                "touchstart",
                useTouchZoomSteps,
                true,
            );

            container.removeEventListener("touchend", finishTouchZoom, true);
            container.removeEventListener("touchcancel", finishTouchZoom, true);
        },
    };
}

/** Mark the dropzone itself, in the theme colors of the container. */
export function addLocationMarker(
    leafletMap: LeafletMap,
    position: LatLngTuple,
    container: HTMLElement,
) {
    const theme = getTheme(container);

    circleMarker(position, {
        className: "map-location-marker",
        radius: 8,
        color: theme.mapDirection,
        fillColor: theme.mapOutline,
        fillOpacity: 1,
        weight: 3,
    }).addTo(leafletMap);
}

/** Hold other animations while zooming. Returns a function that stops this. */
export function pauseAnimationsDuringZoom(
    leafletMap: LeafletMap,
    isTouchZooming: () => boolean,
    onTouchZoomingChange: (zooming: boolean) => void,
) {
    let releaseZoom: (() => void) | undefined;

    const pauseMapAnimations = () => {
        // Keep pinch controls hidden through Leaflet's settling animation.
        onTouchZoomingChange(isTouchZooming());
        releaseZoom ??= holdAnimations();
    };

    const releaseMapAnimations = () => {
        onTouchZoomingChange(false);
        releaseZoom?.();
        releaseZoom = undefined;
    };

    leafletMap.on("zoomstart", pauseMapAnimations);
    leafletMap.on("zoomend", releaseMapAnimations);

    return () => {
        leafletMap.off("zoomstart", pauseMapAnimations);
        leafletMap.off("zoomend", releaseMapAnimations);
        releaseMapAnimations();
    };
}

/** Keep Leaflet and the frame's height variable in step with the container. */
export function observeMapSize(leafletMap: LeafletMap, container: HTMLElement) {
    const observer = new ResizeObserver(([entry]) => {
        const frame = container.closest(".map-frame");
        if (entry && frame instanceof HTMLElement) {
            frame.style.setProperty(
                "--map-viewport-height",
                `${entry.contentRect.height}px`,
            );
        }

        leafletMap.invalidateSize({ pan: false });
    });

    observer.observe(container);
    return () => observer.disconnect();
}
