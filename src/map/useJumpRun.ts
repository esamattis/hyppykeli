import {
    createJumpRunCalculator,
    landingTargetForRun,
} from "#app/map/jumpRun.ts";
import { createJumpRunEdits } from "#app/map/jumpRunEdits.ts";
import { getJumpRunError } from "#app/map/jumpRunError.ts";
import { getJumpRunPaths } from "#app/map/jumpRunPaths.ts";
import {
    directionIntoWind,
    getPlacementGroup,
    planJumpRunAt,
} from "#app/map/jumpRunPlacement.ts";
import { useAutomaticJumpRun } from "#app/map/useAutomaticJumpRun.ts";
import { useJumpRunDirection } from "#app/map/useJumpRunDirection.ts";
import { useJumpRunState } from "#app/map/useJumpRunState.ts";
import { useJumpRunView } from "#app/map/useJumpRunView.ts";
import { useOpeningTarget } from "#app/map/useOpeningTarget.ts";
import { getMapWindData } from "#app/map/windData.ts";
import { isValidPosition } from "#app/shared/coordinates.ts";
import { DROPZONE_ELEVATION, QUERY_PARAMS } from "#app/state/query.ts";
import { LANDING_COORDINATES } from "#app/weather/state.ts";
import { useMemo } from "preact/hooks";
import type { JumpRunPlacement } from "#app/map/types.ts";
import type { LatLngLiteral, Map as LeafletMap } from "leaflet";
import type { RefObject } from "preact";

export type JumpRun = ReturnType<typeof useJumpRun>;

interface JumpRunOptions {
    leafletInstance: LeafletMap | null;
    leafletRef: RefObject<LeafletMap | null>;
    fullWindow: boolean;
    /** Current minute, which selects the forecast hour. */
    now: number;
    leaveDirectionMode: () => void;
}

/** The planned jump run: its settings, calculated paths and placement actions. */
export function useJumpRun({
    leafletInstance,
    leafletRef,
    fullWindow,
    now,
    leaveDirectionMode,
}: JumpRunOptions) {
    const landingCoordinates = LANDING_COORDINATES.value;
    const calculateJumpRun = useMemo(createJumpRunCalculator, []);
    const state = useJumpRunState();

    const {
        jumpRunStart,
        jumpRunSettings,
        jumpers,
        nextJumper,
        setNextJumper,
        automaticJumpRun,
        disableAutomaticJumpRun,
        defaultJumpRunDirection,
        defaultJumperCount,
    } = state;

    const {
        data,
        time,
        winds,
        averageWind,
        ground,
        freefallWinds,
        canopyWinds,
    } = getMapWindData(now);

    const elevation = DROPZONE_ELEVATION.value;
    const upperWindOverride = QUERY_PARAMS.value.MANUAL_upper_winds;
    const calculation = calculateJumpRun(freefallWinds, jumpRunSettings);
    const jumpRunVelocity = calculation.velocity;

    const runLandingTarget = jumpRunStart
        ? landingTargetForRun(
              jumpRunStart,
              jumpRunSettings,
              jumpers,
              calculation,
              canopyWinds,
          )
        : null;

    const openingTarget = useOpeningTarget(state, calculation, freefallWinds);
    const { placementUnavailable } = openingTarget;

    const { canFitView, fitView, fitJumpRunView } = useJumpRunView({
        leafletInstance,
        leafletRef,
        fullWindow,
        jumpRunStart,
        jumpRunSettings,
        jumpers,
        calculation,
        canopyWinds,
        landingCoordinates,
    });

    const {
        automaticSettings,
        calculateAutomaticRun,
        automaticRunMissing,
        canPositionAutomatic,
        positionAutomaticJumpRun,
        changeAutomaticJumpRun,
    } = useAutomaticJumpRun({
        state,
        leafletInstance,
        leafletRef,
        landingCoordinates,
        averageWind,
        freefallWinds,
        canopyWinds,
        savePositionedRun: openingTarget.savePositionedRun,
        fitJumpRunView,
        leaveDirectionMode,
    });

    const { beginDirectionDrag, aimJumpRunAt, applyJumpRunSettings } =
        useJumpRunDirection({
            state,
            leafletRef,
            calculation,
            calculateJumpRun,
            freefallWinds,
            openingTarget,
        });

    const { applyJumpers, clear, undo } = createJumpRunEdits({
        state,
        jumpRunVelocity,
        openingTarget,
        leaveDirectionMode,
    });

    const positionJumpRunAt = (
        target: LatLngLiteral,
        placement: JumpRunPlacement = "opening",
    ) => {
        if (!isValidPosition(target)) {
            return;
        }

        disableAutomaticJumpRun();
        const creating = !jumpRunStart;

        const settings =
            creating && !QUERY_PARAMS.value.map_run_direction
                ? { ...jumpRunSettings, direction: defaultJumpRunDirection }
                : jumpRunSettings;

        const group = getPlacementGroup(state);

        const planned = planJumpRunAt(
            target,
            placement,
            settings,
            group,
            calculateJumpRun(freefallWinds, settings),
            canopyWinds,
        );

        const { start } = planned;
        const opening = planned.openingTarget;
        openingTarget.setPlacementUnavailable(
            start && opening ? null : placement,
        );
        if (!start || !opening) {
            return;
        }

        openingTarget.savePositionedRun(opening, start, settings, group);
    };

    const describeError = () => {
        if (automaticRunMissing) {
            return getJumpRunError(
                freefallWinds,
                automaticSettings,
                calculateAutomaticRun(freefallWinds, automaticSettings),
                "landing",
            );
        }

        const runFailed = jumpRunStart && !jumpRunVelocity;
        if (!placementUnavailable && !runFailed) {
            return "";
        }

        return getJumpRunError(
            freefallWinds,
            jumpRunSettings,
            calculation,
            placementUnavailable,
        );
    };

    return {
        jumpRunStart,
        jumpRunSettings,
        jumpRunVelocity,
        jumpers,
        nextJumper,
        setNextJumper,
        jumperCount: jumpers.length,
        defaultJumperCount,
        ...getJumpRunPaths(
            jumpRunStart,
            jumpRunSettings,
            jumpers,
            calculation,
            canopyWinds,
        ),
        runLandingTarget,
        calculation,
        averageWind,
        ground,
        winds,
        freefallWinds,
        canopyWinds,
        /** Everything the calculated paths depend on besides the run itself. */
        windInputs: [
            data,
            upperWindOverride,
            elevation,
            ground,
            time,
            now,
        ] as const,
        automaticJumpRun,
        changeAutomaticJumpRun,
        automaticRunMissing,
        canPositionAutomatic,
        positionAutomaticJumpRun,
        jumpRunError: describeError(),
        placementUnavailable,
        canFitView,
        fitView,
        intoWindDirection: directionIntoWind(
            defaultJumpRunDirection,
            averageWind,
        ),
        beginDirectionDrag,
        aimJumpRunAt,
        positionJumpRunAt,
        applyJumpers,
        applyJumpRunSettings,
        clear,
        undo,
    };
}
