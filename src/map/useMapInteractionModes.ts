import { useLayoutEffect } from "preact/hooks";
import type { Map as LeafletMap } from "leaflet";
import type { RefObject } from "preact";

/** Enable the Leaflet controls that fit the full-window and direction modes. */
export function useMapInteractionModes(
    leafletInstance: LeafletMap | null,
    leafletRef: RefObject<LeafletMap | null>,
    fullWindow: boolean,
    placingDirection: boolean,
) {
    useLayoutEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) {
            return;
        }

        const container = leafletInstance.getContainer();
        // Leaflet owns the container's other classes. Toggle only our mode
        // class so Preact does not overwrite them when direction mode changes.
        container.classList.toggle("direction-setting", placingDirection);
        if (placingDirection) {
            leafletInstance.dragging.disable();
        } else {
            leafletInstance.dragging.enable();
        }

        // Choose dragging before Leaflet captures the pointer. In the embedded
        // map, one finger scrolls the page; in full window, it pans the map.
        const selectDragging = (event: PointerEvent) => {
            const scrollsPage = event.pointerType === "touch" && !fullWindow;
            if (placingDirection || scrollsPage) {
                leafletInstance.dragging.disable();
            } else {
                leafletInstance.dragging.enable();
            }
        };

        container.addEventListener("pointerdown", selectDragging, true);
        return () => {
            container.removeEventListener("pointerdown", selectDragging, true);
        };
    }, [leafletInstance, fullWindow, placingDirection]);

    useLayoutEffect(() => {
        if (
            !leafletInstance ||
            leafletRef.current !== leafletInstance ||
            !placingDirection
        ) {
            return;
        }

        const handlers = [
            leafletInstance.doubleClickZoom,
            leafletInstance.touchZoom,
            leafletInstance.boxZoom,
            leafletInstance.keyboard,
        ];

        const enabledHandlers = handlers.filter((handler) => handler.enabled());
        handlers.forEach((handler) => handler.disable());
        return () => {
            // Coordinate changes and unmounts can remove the map before this
            // cleanup runs. Only restore controls on the map still in use.
            if (leafletRef.current !== leafletInstance) {
                return;
            }

            enabledHandlers.forEach((handler) => handler.enable());
        };
    }, [leafletInstance, placingDirection]);

    useLayoutEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) {
            return;
        }

        if (fullWindow && !placingDirection) {
            leafletInstance.scrollWheelZoom.enable();
        } else {
            leafletInstance.scrollWheelZoom.disable();
        }
    }, [leafletInstance, fullWindow, placingDirection]);
}
