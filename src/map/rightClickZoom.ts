import type { Map as LeafletMap, LeafletMouseEvent } from "leaflet";

/** Browsers do not emit dblclick for the right mouse button. */
export function enableRightClickZoomOut(map: LeafletMap): () => void {
    let previous: LeafletMouseEvent | null = null;

    const rightClick = (event: LeafletMouseEvent) => {
        if (
            event.originalEvent.button !== 2 ||
            !map.doubleClickZoom.enabled()
        ) {
            previous = null;
            return;
        }

        const isDoubleClick =
            previous &&
            event.originalEvent.timeStamp - previous.originalEvent.timeStamp <=
                400 &&
            event.containerPoint.distanceTo(previous.containerPoint) <= 5;
        if (!isDoubleClick) {
            previous = event;
            return;
        }

        previous = null;
        const zoom = map.getZoom() - (map.options.zoomDelta ?? 1);
        if (map.options.doubleClickZoom === "center") {
            map.setZoom(zoom);
        } else {
            map.setZoomAround(event.containerPoint, zoom);
        }
    };

    const reset = () => {
        previous = null;
    };

    map.on("contextmenu", rightClick);
    map.on("click movestart", reset);
    return () => {
        map.off("contextmenu", rightClick);
        map.off("click movestart", reset);
    };
}
