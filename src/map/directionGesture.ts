import { point } from "leaflet";
import type { LatLngLiteral, Point } from "leaflet";

export interface JumpRunDirectionGesture {
    direction: number;
    offset: Point;
    center: LatLngLiteral;
}

interface DirectionGestureHandlers {
    begin: (pointer: Point) => JumpRunDirectionGesture | null;
    aim: (direction: number, center: LatLngLiteral) => void;
    onDraggingChange: (dragging: boolean) => void;
}

/**
 * Rotate the jump run by dragging anywhere on the map. The rotation is relative
 * to the drag's initial bearing around the center of the exit sequence.
 */
export function attachDirectionGesture(
    container: HTMLElement,
    { begin, aim, onDraggingChange }: DirectionGestureHandlers,
) {
    let directionGesture: JumpRunDirectionGesture | null = null;
    let pendingAim: Point | null = null;
    let aimFrame: number | null = null;
    const aimAtClientPoint = (x: number, y: number) => {
        if (!dragStart || !directionGesture) return;
        const initial = directionGesture.offset;
        const offset = initial.add(point(x, y).subtract(dragStart));
        if (offset.x === 0 && offset.y === 0) return;
        const rotation =
            Math.atan2(offset.x, -offset.y) - Math.atan2(initial.x, -initial.y);
        const direction =
            (((directionGesture.direction + (rotation * 180) / Math.PI) % 360) +
                360) %
            360;
        aim(direction, directionGesture.center);
    };
    const flushDirectionAim = () => {
        if (aimFrame !== null) cancelAnimationFrame(aimFrame);
        aimFrame = null;
        const target = pendingAim;
        pendingAim = null;
        if (target) aimAtClientPoint(target.x, target.y);
    };
    let dragStart: Point | null = null;
    let dragMoved = false;
    let directionDragged = false;
    let pointerDrag = false;
    const finishDirectionDrag = () => {
        // Commit the last movement even when release precedes the next frame.
        flushDirectionAim();
        directionDragged = dragMoved;
        dragStart = null;
        directionGesture = null;
        dragMoved = false;
        pointerDrag = false;
        onDraggingChange(false);
    };
    const followDirectionDrag = (x: number, y: number) => {
        if (!dragStart) return false;
        if (dragStart.distanceTo(point(x, y)) < 5 && !dragMoved) return false;
        dragMoved = true;
        onDraggingChange(true);
        pendingAim = point(x, y);
        if (aimFrame === null)
            aimFrame = requestAnimationFrame(flushDirectionAim);
        return true;
    };
    const startDirectionPointer = (event: PointerEvent) => {
        // Touch is handled with touch events. Handling it here as well drops
        // the gesture when the browser emits both event types.
        if (event.pointerType === "touch" || event.button !== 0) return;
        if (dragStart) return;
        if (
            event.target instanceof Element &&
            event.target.closest(".leaflet-control")
        )
            return;
        pointerDrag = true;
        directionDragged = false;
        dragMoved = false;
        dragStart = point(event.clientX, event.clientY);
        directionGesture = begin(dragStart);
        onDraggingChange(true);
        try {
            container.setPointerCapture(event.pointerId);
        } catch {
            // The pointer can end before capture is requested.
        }
    };
    const followDirectionPointer = (event: PointerEvent) => {
        if (!pointerDrag) return;
        if (followDirectionDrag(event.clientX, event.clientY))
            event.preventDefault();
    };
    const finishDirectionPointer = (event: PointerEvent) => {
        if (!pointerDrag) return;
        if (container.hasPointerCapture(event.pointerId))
            container.releasePointerCapture(event.pointerId);
        finishDirectionDrag();
    };
    const startDirectionTouch = (event: TouchEvent) => {
        // A mouse drag already owns this gesture.
        if (pointerDrag) return;
        directionDragged = false;
        dragStart = null;
        directionGesture = null;
        dragMoved = false;
        if (event.touches.length !== 1) return;
        if (
            event.target instanceof Element &&
            event.target.closest(".leaflet-control")
        )
            return;
        const touch = event.touches[0];
        if (touch) {
            dragStart = point(touch.clientX, touch.clientY);
            directionGesture = begin(dragStart);
            onDraggingChange(true);
        }
    };
    const followDirectionTouch = (event: TouchEvent) => {
        if (pointerDrag) return;
        if (event.touches.length !== 1) {
            finishDirectionDrag();
            return;
        }
        const touch = event.touches[0];
        if (!dragStart || !touch) return;
        if (followDirectionDrag(touch.clientX, touch.clientY))
            event.preventDefault();
    };
    const finishDirectionTouch = (event: TouchEvent) => {
        if (pointerDrag) return;
        if (dragMoved) event.preventDefault();
        finishDirectionDrag();
    };

    const listeners = new AbortController();
    const { signal } = listeners;
    container.addEventListener("pointerdown", startDirectionPointer, {
        signal,
    });
    container.addEventListener("pointermove", followDirectionPointer, {
        signal,
    });
    container.addEventListener("pointerup", finishDirectionPointer, { signal });
    container.addEventListener("pointercancel", finishDirectionPointer, {
        signal,
    });
    container.addEventListener("touchstart", startDirectionTouch, { signal });
    container.addEventListener("touchmove", followDirectionTouch, {
        passive: false,
        signal,
    });
    container.addEventListener("touchend", finishDirectionTouch, {
        passive: false,
        signal,
    });
    container.addEventListener("touchcancel", finishDirectionTouch, { signal });

    return {
        /** Whether the latest gesture rotated the run instead of being a click. */
        wasDragged: () => directionDragged,
        detach() {
            listeners.abort();
            if (aimFrame !== null) cancelAnimationFrame(aimFrame);
            pendingAim = null;
            onDraggingChange(false);
        },
    };
}
