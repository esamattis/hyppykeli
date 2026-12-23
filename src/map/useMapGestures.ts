import { attachDirectionGesture } from "#app/map/directionGesture.ts";
import { openPlacementCallout } from "#app/map/placementCallout.tsx";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import type { PlacementCallout } from "#app/map/placementCallout.tsx";
import type { JumpRun } from "#app/map/useJumpRun.ts";
import type {
    LatLngLiteral,
    LeafletMouseEvent,
    Map as LeafletMap,
} from "leaflet";
import type { RefObject } from "preact";

/**
 * Clicking asks to position the run. In direction mode, dragging rotates the run
 * and clicking leaves the mode without moving it.
 */
export function useMapGestures(
    leafletInstance: LeafletMap | null,
    leafletRef: RefObject<LeafletMap>,
    placingDirection: boolean,
    leaveDirectionMode: () => void,
    jumpRun: JumpRun,
) {
    const [draggingDirection, setDraggingDirection] = useState(false);
    // Keep the listeners independent of the run start and heading, so a rotation
    // does not reset the gesture that causes it.
    const jumpRunRef = useRef(jumpRun);
    jumpRunRef.current = jumpRun;

    useLayoutEffect(() => {
        if (
            !leafletInstance ||
            leafletRef.current !== leafletInstance ||
            !placingDirection
        )
            return;
        const gesture = attachDirectionGesture(leafletInstance.getContainer(), {
            begin: (pointer) => jumpRunRef.current.beginDirectionDrag(pointer),
            aim: (direction, center) =>
                jumpRunRef.current.aimJumpRunAt(direction, center),
            onDraggingChange: setDraggingDirection,
        });
        const leaveOnClick = () => {
            if (!gesture.wasDragged()) leaveDirectionMode();
        };
        leafletInstance.on("click", leaveOnClick);
        return () => {
            leafletInstance.off("click", leaveOnClick);
            gesture.detach();
        };
    }, [leafletInstance, placingDirection]);

    useLayoutEffect(() => {
        if (
            !leafletInstance ||
            leafletRef.current !== leafletInstance ||
            placingDirection
        )
            return;
        const container = leafletInstance.getContainer();
        let pointerFocus = false;
        let pendingPoint: ReturnType<typeof setTimeout> | undefined;
        let doubleClickTimeStamp = -1;
        let callout: PlacementCallout | null = null;
        let dismissedClick: Event | null = null;

        const cancelPendingPoint = () => {
            clearTimeout(pendingPoint);
            pendingPoint = undefined;
        };
        const dismissPlacement = () => {
            cancelPendingPoint();
            callout?.close();
            callout = null;
        };
        const dismissOutside = (event: MouseEvent) => {
            if (!callout && pendingPoint === undefined) return;
            if (event.target instanceof Node && callout?.contains(event.target))
                return;
            dismissedClick = event;
            dismissPlacement();
        };
        const confirmPositionAt = (target: LatLngLiteral) => {
            dismissPlacement();
            callout = openPlacementCallout(
                leafletInstance,
                target,
                (placement) => {
                    dismissPlacement();
                    jumpRunRef.current.positionJumpRunAt(target, placement);
                },
            );
        };
        const cancelDoubleClick = (event: LeafletMouseEvent) => {
            doubleClickTimeStamp = event.originalEvent.timeStamp;
            dismissPlacement();
        };
        const selectPoint = (event: LeafletMouseEvent) => {
            if (event.originalEvent === dismissedClick) return;
            cancelPendingPoint();
            // Leaflet can synthesize dblclick before dispatching the second
            // click, so also ignore that click by its original timestamp.
            if (
                event.originalEvent.detail > 1 ||
                event.originalEvent.timeStamp === doubleClickTimeStamp
            )
                return;
            const target = event.latlng;
            pendingPoint = setTimeout(() => {
                pendingPoint = undefined;
                confirmPositionAt(target);
            }, 300);
        };
        const trackKeyboard = (event: KeyboardEvent) => {
            pointerFocus = false;
            if (event.key === "Escape") dismissPlacement();
        };
        const selectWithKeyboard = (event: KeyboardEvent) => {
            if (
                event.target === container &&
                !pointerFocus &&
                (event.key === "Enter" || event.key === " ")
            ) {
                event.preventDefault();
                jumpRunRef.current.positionJumpRunAt(
                    leafletInstance.getCenter(),
                );
            }
        };

        const listeners = new AbortController();
        const { signal } = listeners;
        container.addEventListener(
            "pointerdown",
            () => {
                pointerFocus = true;
            },
            { capture: true, signal },
        );
        container.addEventListener("keydown", selectWithKeyboard, { signal });
        document.addEventListener("keydown", trackKeyboard, {
            capture: true,
            signal,
        });
        document.addEventListener("click", dismissOutside, {
            capture: true,
            signal,
        });
        leafletInstance.on("movestart", dismissPlacement);
        leafletInstance.on("click", selectPoint);
        leafletInstance.on("dblclick", cancelDoubleClick);
        return () => {
            dismissPlacement();
            listeners.abort();
            leafletInstance.off("movestart", dismissPlacement);
            leafletInstance.off("click", selectPoint);
            leafletInstance.off("dblclick", cancelDoubleClick);
        };
    }, [leafletInstance, placingDirection]);

    return draggingDirection;
}
