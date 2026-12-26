import { startForAutomaticRun } from "#app/map/automaticPlacement.ts";
import {
    createJumpRunCalculator,
    openingTargetForRun,
} from "#app/map/jumpRun.ts";
import {
    directionIntoWind,
    getPlacementGroup,
} from "#app/map/jumpRunPlacement.ts";
import { isMapRunCleared, writeMapQuery } from "#app/map/mapQuery.ts";
import { QUERY_PARAMS, navigateQs } from "#app/state/query.ts";
import { useEffect, useMemo, useRef } from "preact/hooks";
import type { PlannedJumpRun } from "#app/map/jumpRunBounds.ts";
import type { MapWindLevel, WindAtHeight } from "#app/map/types.ts";
import type { JumpRunState } from "#app/map/useJumpRunState.ts";
import type { OpeningTarget } from "#app/map/useOpeningTarget.ts";
import type { LatLngLiteral, Map as LeafletMap } from "leaflet";
import type { RefObject } from "preact";

interface AutomaticJumpRunOptions {
    state: JumpRunState;
    leafletInstance: LeafletMap | null;
    leafletRef: RefObject<LeafletMap | null>;
    landingCoordinates: LatLngLiteral | null;
    averageWind: MapWindLevel;
    freefallWinds: WindAtHeight[];
    canopyWinds: WindAtHeight[];
    savePositionedRun: OpeningTarget["savePositionedRun"];
    fitJumpRunView: (run: PlannedJumpRun, animate: boolean) => void;
    leaveDirectionMode: () => void;
}

/**
 * Placement of the run so that the openings are upwind of the landing point,
 * repeated whenever the landing point or the winds change.
 */
export function useAutomaticJumpRun({
    state,
    leafletInstance,
    leafletRef,
    landingCoordinates,
    averageWind,
    freefallWinds,
    canopyWinds,
    savePositionedRun,
    fitJumpRunView,
    leaveDirectionMode,
}: AutomaticJumpRunOptions) {
    const {
        jumpRunStart,
        jumpRunSettings,
        automaticJumpRun,
        setAutomaticJumpRun,
        defaultJumpRunDirection,
    } = state;

    const calculateAutomaticRun = useMemo(createJumpRunCalculator, []);

    const keepsDirection =
        jumpRunStart ||
        (QUERY_PARAMS.value.map_run_direction &&
            !isMapRunCleared(QUERY_PARAMS.value));

    const automaticSettings = {
        ...jumpRunSettings,
        direction: directionIntoWind(
            keepsDirection
                ? jumpRunSettings.direction
                : defaultJumpRunDirection,
            averageWind,
        ),
    };

    const automaticGroup = getPlacementGroup(state);

    const automaticPlacementKey = JSON.stringify([
        landingCoordinates,
        automaticSettings,
        automaticGroup,
        freefallWinds,
        canopyWinds,
    ]);

    const automaticStart = useMemo(
        () =>
            landingCoordinates
                ? startForAutomaticRun(
                      landingCoordinates,
                      automaticSettings,
                      automaticGroup,
                      calculateAutomaticRun(freefallWinds, automaticSettings),
                      canopyWinds,
                  )
                : null,
        [automaticPlacementKey],
    );

    const canPositionAutomatic = !!automaticStart;

    const positionAutomaticJumpRun = (
        preserveExistingView: boolean = false,
    ) => {
        const leafletMap = leafletRef.current;
        if (!automaticStart || !leafletMap) {
            return;
        }

        leaveDirectionMode();

        const calculation = calculateAutomaticRun(
            freefallWinds,
            automaticSettings,
        );

        const target = openingTargetForRun(
            automaticStart,
            automaticSettings,
            automaticGroup,
            calculation,
        );
        if (!target || !calculation.velocity) {
            return;
        }

        savePositionedRun(
            target,
            automaticStart,
            automaticSettings,
            automaticGroup,
        );
        // Updating an existing run with the placement button keeps the user's
        // viewport, even when the updated paths extend outside it.
        if (preserveExistingView && jumpRunStart) {
            return;
        }

        fitJumpRunView(
            {
                start: automaticStart,
                settings: automaticSettings,
                group: automaticGroup,
                calculation,
            },
            true,
        );
    };

    const automaticUpdateKey = JSON.stringify([
        landingCoordinates,
        freefallWinds,
        canopyWinds,
    ]);

    const lastAutomaticUpdate = useRef(
        jumpRunStart || isMapRunCleared(QUERY_PARAMS.peek())
            ? automaticUpdateKey
            : null,
    );

    useEffect(() => {
        if (
            !automaticJumpRun ||
            !canPositionAutomatic ||
            !leafletInstance ||
            isMapRunCleared(QUERY_PARAMS.peek()) ||
            lastAutomaticUpdate.current === automaticUpdateKey
        ) {
            return;
        }

        lastAutomaticUpdate.current = automaticUpdateKey;
        positionAutomaticJumpRun();
    });

    const changeAutomaticJumpRun = (checked: boolean) => {
        setAutomaticJumpRun(checked);
        if (checked) {
            lastAutomaticUpdate.current = null;
            if (!jumpRunStart) {
                navigateQs(writeMapQuery("map_run_start", undefined), {
                    replace: true,
                });
            }

            positionAutomaticJumpRun();
        }
    };

    const automaticRunMissing =
        automaticJumpRun &&
        !jumpRunStart &&
        !!landingCoordinates &&
        !isMapRunCleared(QUERY_PARAMS.value) &&
        !automaticStart;

    return {
        automaticSettings,
        calculateAutomaticRun,
        automaticRunMissing,
        canPositionAutomatic,
        positionAutomaticJumpRun,
        changeAutomaticJumpRun,
    };
}
