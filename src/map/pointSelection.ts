import { openPlacementCallout } from "#app/map/placementCallout.tsx";
import type { PlacementCallout } from "#app/map/placementCallout.tsx";
import type { JumpRun } from "#app/map/useJumpRun.ts";
import type {
    LatLngLiteral,
    LeafletMouseEvent,
    Map as LeafletMap,
} from "leaflet";

/**
 * Clicking or pressing Enter on the map asks to position the run. Returns a
 * function that removes the listeners and any open question.
 */
export function attachPointSelection(
    leafletMap: LeafletMap,
    jumpRunRef: { readonly current: JumpRun },
) {
    const prompt = createPlacementPrompt(leafletMap, jumpRunRef);
    let doubleClickTimeStamp = -1;
    let dismissedClick: Event | null = null;

    const dismissOutside = (event: MouseEvent) => {
        if (!prompt.isActive()) {
            return;
        }

        if (event.target instanceof Node && prompt.contains(event.target)) {
            return;
        }

        dismissedClick = event;
        prompt.dismiss();
    };

    const cancelDoubleClick = (event: LeafletMouseEvent) => {
        doubleClickTimeStamp = event.originalEvent.timeStamp;
        prompt.dismiss();
    };

    const selectPoint = (event: LeafletMouseEvent) => {
        if (event.originalEvent === dismissedClick) {
            return;
        }

        prompt.cancelPending();
        // Leaflet can synthesize dblclick before dispatching the second
        // click, so also ignore that click by its original timestamp.
        if (
            event.originalEvent.detail > 1 ||
            event.originalEvent.timeStamp === doubleClickTimeStamp
        ) {
            return;
        }

        prompt.openSoonAt(event.latlng);
    };

    const listeners = new AbortController();
    const { signal } = listeners;

    attachKeyboardSelection(
        leafletMap,
        jumpRunRef,
        () => prompt.dismiss(),
        signal,
    );

    document.addEventListener("click", dismissOutside, {
        capture: true,
        signal,
    });

    leafletMap.on("movestart", prompt.dismiss);
    leafletMap.on("click", selectPoint);
    leafletMap.on("dblclick", cancelDoubleClick);
    return () => {
        prompt.dismiss();
        listeners.abort();
        leafletMap.off("movestart", prompt.dismiss);
        leafletMap.off("click", selectPoint);
        leafletMap.off("dblclick", cancelDoubleClick);
    };
}

/** The placement callout, opened after a delay that rules out a double click. */
function createPlacementPrompt(
    leafletMap: LeafletMap,
    jumpRunRef: { readonly current: JumpRun },
) {
    let pendingPoint: ReturnType<typeof setTimeout> | undefined;
    let callout: PlacementCallout | null = null;

    const cancelPending = () => {
        clearTimeout(pendingPoint);
        pendingPoint = undefined;
    };

    const dismiss = () => {
        cancelPending();
        callout?.close();
        callout = null;
    };

    const openAt = (target: LatLngLiteral) => {
        dismiss();

        callout = openPlacementCallout(leafletMap, target, (placement) => {
            dismiss();
            jumpRunRef.current.positionJumpRunAt(target, placement);
        });
    };

    return {
        cancelPending,
        dismiss,
        openSoonAt(target: LatLngLiteral) {
            pendingPoint = setTimeout(() => {
                pendingPoint = undefined;
                openAt(target);
            }, 300);
        },
        isActive: () => !!callout || pendingPoint !== undefined,
        contains: (node: Node) => !!callout?.contains(node),
    };
}

/** Enter or Space on a keyboard-focused map positions the run at its center. */
function attachKeyboardSelection(
    leafletMap: LeafletMap,
    jumpRunRef: { readonly current: JumpRun },
    dismissPlacement: () => void,
    signal: AbortSignal,
) {
    const container = leafletMap.getContainer();
    let pointerFocus = false;

    const trackKeyboard = (event: KeyboardEvent) => {
        pointerFocus = false;
        if (event.key === "Escape") {
            dismissPlacement();
        }
    };

    const selectWithKeyboard = (event: KeyboardEvent) => {
        if (
            event.target === container &&
            !pointerFocus &&
            (event.key === "Enter" || event.key === " ")
        ) {
            event.preventDefault();
            jumpRunRef.current.positionJumpRunAt(leafletMap.getCenter());
        }
    };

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
}
