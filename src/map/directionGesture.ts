import { toDegrees, normalizeDegrees } from "#app/shared/angles.ts";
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

interface Drag {
    start: Point;
    gesture: JumpRunDirectionGesture | null;
    moved: boolean;
    /** A mouse or pen drag, as opposed to a touch one. */
    pointer: boolean;
}

/** Map controls handle their own input. */
function isMapControl(target: EventTarget | null) {
    return (
        target instanceof Element && target.closest(".leaflet-control") !== null
    );
}

/**
 * Rotate the jump run by dragging anywhere on the map. The rotation is relative
 * to the drag's initial bearing around the center of the exit sequence.
 */
export function attachDirectionGesture(
    container: HTMLElement,
    { begin, aim, onDraggingChange }: DirectionGestureHandlers,
) {
    let drag: Drag | null = null;
    let pendingAim: Point | null = null;
    let aimFrame: number | null = null;
    let directionDragged = false;

    const aimAtClientPoint = (x: number, y: number) => {
        if (!drag?.gesture) {
            return;
        }

        const { offset: initial, direction, center } = drag.gesture;
        const offset = initial.add(point(x, y).subtract(drag.start));
        if (offset.x === 0 && offset.y === 0) {
            return;
        }

        const rotation =
            Math.atan2(offset.x, -offset.y) - Math.atan2(initial.x, -initial.y);

        aim(normalizeDegrees(direction + toDegrees(rotation)), center);
    };

    const flushDirectionAim = () => {
        if (aimFrame !== null) {
            cancelAnimationFrame(aimFrame);
        }

        aimFrame = null;
        const target = pendingAim;
        pendingAim = null;
        if (target) {
            aimAtClientPoint(target.x, target.y);
        }
    };

    const resetDrag = () => {
        directionDragged = false;
        drag = null;
    };

    const startDirectionDrag = (x: number, y: number, pointer: boolean) => {
        resetDrag();
        drag = {
            start: point(x, y),
            gesture: null,
            moved: false,
            pointer,
        };
        drag.gesture = begin(drag.start);
        onDraggingChange(true);
    };

    const finishDirectionDrag = () => {
        // Commit the last movement even when release precedes the next frame.
        flushDirectionAim();
        directionDragged = drag?.moved ?? false;
        drag = null;
        onDraggingChange(false);
    };

    const followDirectionDrag = (x: number, y: number) => {
        if (!drag) {
            return false;
        }

        if (drag.start.distanceTo(point(x, y)) < 5 && !drag.moved) {
            return false;
        }

        drag.moved = true;
        onDraggingChange(true);
        pendingAim = point(x, y);
        if (aimFrame === null) {
            aimFrame = requestAnimationFrame(flushDirectionAim);
        }

        return true;
    };

    const startDirectionPointer = (event: PointerEvent) => {
        // Touch is handled with touch events. Handling it here as well drops
        // the gesture when the browser emits both event types.
        if (event.pointerType === "touch" || event.button !== 0) {
            return;
        }

        if (drag || isMapControl(event.target)) {
            return;
        }

        startDirectionDrag(event.clientX, event.clientY, true);
        try {
            container.setPointerCapture(event.pointerId);
        } catch {
            // The pointer can end before capture is requested.
        }
    };

    const followDirectionPointer = (event: PointerEvent) => {
        if (!drag?.pointer) {
            return;
        }

        if (followDirectionDrag(event.clientX, event.clientY)) {
            event.preventDefault();
        }
    };

    const finishDirectionPointer = (event: PointerEvent) => {
        if (!drag?.pointer) {
            return;
        }

        if (container.hasPointerCapture(event.pointerId)) {
            container.releasePointerCapture(event.pointerId);
        }

        finishDirectionDrag();
    };

    const startDirectionTouch = (event: TouchEvent) => {
        // A mouse drag already owns this gesture.
        if (drag?.pointer) {
            return;
        }

        resetDrag();
        if (event.touches.length !== 1 || isMapControl(event.target)) {
            return;
        }

        const touch = event.touches[0];
        if (touch) {
            startDirectionDrag(touch.clientX, touch.clientY, false);
        }
    };

    const followDirectionTouch = (event: TouchEvent) => {
        if (drag?.pointer) {
            return;
        }

        if (event.touches.length !== 1) {
            finishDirectionDrag();
            return;
        }

        const touch = event.touches[0];
        if (touch && followDirectionDrag(touch.clientX, touch.clientY)) {
            event.preventDefault();
        }
    };

    const finishDirectionTouch = (event: TouchEvent) => {
        if (drag?.pointer) {
            return;
        }

        if (drag?.moved) {
            event.preventDefault();
        }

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
            if (aimFrame !== null) {
                cancelAnimationFrame(aimFrame);
            }

            pendingAim = null;
            onDraggingChange(false);
        },
    };
}
