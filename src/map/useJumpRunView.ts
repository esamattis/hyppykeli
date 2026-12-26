import { flyToJumpRun, getJumpRunBounds } from "#app/map/jumpRunBounds.ts";
import { useLayoutEffect, useRef } from "preact/hooks";
import type { PlannedJumpRun } from "#app/map/jumpRunBounds.ts";
import type {
    JumpRunCalculation,
    JumpRunJumper,
    JumpRunSettings,
    WindAtHeight,
} from "#app/map/types.ts";
import type { LatLngLiteral, Map as LeafletMap } from "leaflet";
import type { RefObject } from "preact";

interface JumpRunViewOptions {
    leafletInstance: LeafletMap | null;
    leafletRef: RefObject<LeafletMap | null>;
    fullWindow: boolean;
    jumpRunStart: LatLngLiteral | null;
    jumpRunSettings: JumpRunSettings;
    jumpers: JumpRunJumper[];
    calculation: JumpRunCalculation;
    canopyWinds: WindAtHeight[];
    landingCoordinates: LatLngLiteral | null;
}

/** Fitting the map view to the jump run, also when the map changes size. */
export function useJumpRunView({
    leafletInstance,
    leafletRef,
    fullWindow,
    jumpRunStart,
    jumpRunSettings,
    jumpers,
    calculation,
    canopyWinds,
    landingCoordinates,
}: JumpRunViewOptions) {
    /** Fit the current flight paths using the same view as automatic placement. */
    const fitJumpRunView = (run: PlannedJumpRun, animate: boolean) => {
        const leafletMap = leafletRef.current;
        const bounds = getJumpRunBounds(run, canopyWinds, landingCoordinates);
        if (leafletMap && bounds) {
            flyToJumpRun(leafletMap, bounds, animate);
        }
    };

    const canFitView =
        !!leafletInstance && !!jumpRunStart && !!calculation.velocity;

    const fitView = (animate: boolean = false) => {
        if (!jumpRunStart) {
            return;
        }

        fitJumpRunView(
            {
                start: jumpRunStart,
                settings: jumpRunSettings,
                group: jumpers,
                calculation,
            },
            animate,
        );
    };

    const previousFullWindow = useRef(fullWindow);

    useLayoutEffect(() => {
        if (previousFullWindow.current === fullWindow) {
            return;
        }

        previousFullWindow.current = fullWindow;
        if (!leafletInstance || leafletRef.current !== leafletInstance) {
            return;
        }

        leafletInstance.invalidateSize({ pan: false });
        fitView();
    }, [fullWindow, leafletInstance]);

    return { canFitView, fitView, fitJumpRunView };
}
