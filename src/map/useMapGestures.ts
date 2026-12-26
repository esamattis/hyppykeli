import { attachDirectionGesture } from "#app/map/directionGesture.ts";
import { attachPointSelection } from "#app/map/pointSelection.ts";
import { useLayoutEffect, useRef, useState } from "preact/hooks";
import type { JumpRun } from "#app/map/useJumpRun.ts";
import type { Map as LeafletMap } from "leaflet";
import type { RefObject } from "preact";

/**
 * Clicking asks to position the run. In direction mode, dragging rotates the run
 * and clicking leaves the mode without moving it.
 */
export function useMapGestures(
    leafletInstance: LeafletMap | null,
    leafletRef: RefObject<LeafletMap | null>,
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
        ) {
            return;
        }

        return attachDirectionMode(
            leafletInstance,
            jumpRunRef,
            setDraggingDirection,
            leaveDirectionMode,
        );
    }, [leafletInstance, placingDirection]);

    useLayoutEffect(() => {
        if (
            !leafletInstance ||
            leafletRef.current !== leafletInstance ||
            placingDirection
        ) {
            return;
        }

        return attachPointSelection(leafletInstance, jumpRunRef);
    }, [leafletInstance, placingDirection]);

    return draggingDirection;
}

function attachDirectionMode(
    leafletMap: LeafletMap,
    jumpRunRef: { readonly current: JumpRun },
    onDraggingChange: (dragging: boolean) => void,
    leaveDirectionMode: () => void,
) {
    const gesture = attachDirectionGesture(leafletMap.getContainer(), {
        begin: (pointer) => jumpRunRef.current.beginDirectionDrag(pointer),
        aim: (direction, center) =>
            jumpRunRef.current.aimJumpRunAt(direction, center),
        onDraggingChange,
    });

    const leaveOnClick = () => {
        if (!gesture.wasDragged()) {
            leaveDirectionMode();
        }
    };

    leafletMap.on("click", leaveOnClick);
    return () => {
        leafletMap.off("click", leaveOnClick);
        gesture.detach();
    };
}
