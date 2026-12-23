import { startForAutomaticRun } from "#app/map/automaticPlacement.ts";
import {
    CANOPY_PATTERN_HEIGHT,
    DEFAULT_CANOPY_DESCENT_RATE_MPS,
    DEFAULT_CANOPY_GLIDE_RATIO,
    getCanopyDrift,
} from "#app/map/canopy.ts";
import {
    driftCoordinates,
    getWindAtHeight,
    jumpRunCoordinates,
} from "#app/map/freefall.ts";
import {
    createJumpRunCalculator,
    landingTargetForRun,
    openingTargetForRun,
    startForOpeningTarget,
    startForRunCenter,
} from "#app/map/jumpRun.ts";
import { flyToJumpRun, getJumpRunBounds } from "#app/map/jumpRunBounds.ts";
import { isMapRunCleared, writeMapQuery } from "#app/map/mapQuery.ts";
import {
    isValidJumper,
    isValidJumpRunSettings,
    useMapState,
} from "#app/map/mapState.ts";
import {
    DEFAULT_WINGSUIT_DESCENT_RATE_MPS,
    DEFAULT_WINGSUIT_GLIDE_RATIO,
} from "#app/map/wingsuit.ts";
import { getMapWindData } from "#app/map/windData.ts";
import { t } from "#app/i18n/index.ts";
import { isValidPosition } from "#app/shared/coordinates.ts";
import {
    DROPZONE_ELEVATION,
    QUERY_PARAMS,
    navigateQs,
} from "#app/state/query.ts";
import { LANDING_COORDINATES } from "#app/weather/state.ts";
import { latLng, point } from "leaflet";
import {
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "preact/hooks";
import type { JumpRunDirectionGesture } from "#app/map/directionGesture.ts";
import type { PlannedJumpRun } from "#app/map/jumpRunBounds.ts";
import type {
    JumpRunJumper,
    JumpRunPlacement,
    JumpRunSettings,
} from "#app/map/types.ts";
import type { LatLngLiteral, Map as LeafletMap, Point } from "leaflet";
import type { RefObject } from "preact";

export const DEFAULT_JUMPER: Readonly<JumpRunJumper> = {
    speedKmh: 180,
    openingHeight: 800,
};

export type JumpRun = ReturnType<typeof useJumpRun>;

interface JumpRunOptions {
    leafletInstance: LeafletMap | null;
    leafletRef: RefObject<LeafletMap>;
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
    const directionCenterRef = useRef<LatLngLiteral>(null);
    const directionCenterKeyRef = useRef("");
    const openingTargetRef = useRef<LatLngLiteral>(null);
    const openingTargetKeyRef = useRef("");
    const calculateJumpRun = useMemo(createJumpRunCalculator, []);
    const calculateAutomaticRun = useMemo(createJumpRunCalculator, []);
    const [jumpRunStart, setJumpRunStart] = useMapState(
        "map_run_start",
        null as LatLngLiteral | null,
        (value) => value === null || isValidPosition(value),
    );
    const [automaticJumpRun, setAutomaticJumpRun] = useMapState(
        "map_run_automatic",
        true,
        (value) => typeof value === "boolean",
    );
    const disableAutomaticJumpRun = () => {
        if (QUERY_PARAMS.peek().map_run_automatic !== "false")
            setAutomaticJumpRun(false);
    };
    const [jumpers, setJumpers] = useMapState(
        "map_jumpers",
        [{ ...DEFAULT_JUMPER }] as JumpRunJumper[],
        (value) => Array.isArray(value) && value.every(isValidJumper),
    );
    const [nextJumper, setNextJumper] = useMapState(
        "map_next_jumper",
        { ...DEFAULT_JUMPER } as JumpRunJumper,
        isValidJumper,
    );
    const jumperCount = jumpers.length;
    const defaultJumpRunDirectionValue = Number(
        QUERY_PARAMS.value.default_jump_run_direction,
    );
    const defaultJumpRunDirection =
        QUERY_PARAMS.value.default_jump_run_direction?.trim() &&
        Number.isFinite(defaultJumpRunDirectionValue) &&
        defaultJumpRunDirectionValue >= 0 &&
        defaultJumpRunDirectionValue <= 360
            ? defaultJumpRunDirectionValue
            : 0;
    const [jumpRunSettings, setJumpRunSettings] = useMapState(
        "map_run_settings",
        {
            direction: defaultJumpRunDirection,
            speedKmh: 157,
            separationSeconds: 5,
            exitHeight: 4000,
            wingsuitGlideRatio: DEFAULT_WINGSUIT_GLIDE_RATIO,
            wingsuitDescentRateMps: DEFAULT_WINGSUIT_DESCENT_RATE_MPS,
            canopyGlideRatio: DEFAULT_CANOPY_GLIDE_RATIO,
            canopyDescentRateMps: DEFAULT_CANOPY_DESCENT_RATE_MPS,
        } as JumpRunSettings,
        isValidJumpRunSettings,
    );
    const defaultJumperCountValue = Number(
        QUERY_PARAMS.value.default_jump_group_count,
    );
    const defaultJumperCount =
        QUERY_PARAMS.value.default_jump_group_count?.trim() &&
        Number.isInteger(defaultJumperCountValue) &&
        defaultJumperCountValue >= 1 &&
        defaultJumperCountValue <= 100
            ? defaultJumperCountValue
            : 6;
    const [placementUnavailable, setPlacementUnavailable] =
        useState<JumpRunPlacement | null>(null);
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
    const openingKey = (
        start: LatLngLiteral | null,
        settings: JumpRunSettings,
        group: JumpRunJumper[],
    ) => JSON.stringify([start, settings, group, freefallWinds]);
    const currentOpeningTarget = () => {
        // Preserve the target across rotations, but derive it again after
        // other edits or restored URL state.
        const key = openingKey(jumpRunStart, jumpRunSettings, jumpers);
        if (key !== openingTargetKeyRef.current) {
            openingTargetRef.current = jumpRunStart
                ? openingTargetForRun(
                      jumpRunStart,
                      jumpRunSettings,
                      jumpers,
                      calculation,
                  )
                : null;
            openingTargetKeyRef.current = key;
        }
        return openingTargetRef.current;
    };
    const savePositionedRun = (
        target: LatLngLiteral,
        start: LatLngLiteral,
        settings: JumpRunSettings,
        group: JumpRunJumper[],
    ) => {
        setPlacementUnavailable(null);
        openingTargetRef.current = { lat: target.lat, lng: target.lng };
        openingTargetKeyRef.current = openingKey(start, settings, group);
        navigateQs(
            {
                ...writeMapQuery("map_run_start", start),
                ...writeMapQuery("map_run_settings", settings),
                ...writeMapQuery("map_jumpers", group),
            },
            { replace: true },
        );
    };

    const placementGroup = () => {
        const creating = !jumpRunStart;
        const untouched =
            jumpers.length === 0 ||
            (jumpers.length === 1 &&
                jumpers[0]?.speedKmh === DEFAULT_JUMPER.speedKmh &&
                jumpers[0]?.openingHeight === DEFAULT_JUMPER.openingHeight);
        const positionedJumpers =
            !creating || !untouched
                ? jumpers
                : Array.from({ length: defaultJumperCount }, () => ({
                      ...nextJumper,
                  }));
        return positionedJumpers.length ? positionedJumpers : [nextJumper];
    };
    const positionJumpRunAt = (
        target: LatLngLiteral,
        placement: JumpRunPlacement = "opening",
    ) => {
        if (!isValidPosition(target)) return;
        disableAutomaticJumpRun();
        const creating = !jumpRunStart;
        const settings =
            creating && !QUERY_PARAMS.value.map_run_direction
                ? { ...jumpRunSettings, direction: defaultJumpRunDirection }
                : jumpRunSettings;
        const group = placementGroup();
        const calculation = calculateJumpRun(freefallWinds, settings);
        const start =
            placement === "landing"
                ? startForAutomaticRun(
                      target,
                      settings,
                      group,
                      calculation,
                      canopyWinds,
                  )
                : placement === "center"
                  ? startForRunCenter(target, settings, group, calculation)
                  : startForOpeningTarget(target, settings, group, calculation);
        const openingTarget =
            placement === "opening"
                ? target
                : start &&
                  openingTargetForRun(start, settings, group, calculation);
        setPlacementUnavailable(start && openingTarget ? null : placement);
        if (!start || !openingTarget) return;
        savePositionedRun(openingTarget, start, settings, group);
    };
    // Wind directions describe where the wind comes from. Pick the end
    // of the configured axis with a headwind; keep the axis in a crosswind.
    const directionIntoWind = (direction: number) =>
        averageWind.speed !== null &&
        averageWind.speed > 0 &&
        averageWind.direction !== null &&
        Math.cos(((direction - averageWind.direction) * Math.PI) / 180) < -1e-10
            ? (direction + 180) % 360
            : direction;
    const intoWindDirection = directionIntoWind(defaultJumpRunDirection);
    const automaticSettings = {
        ...jumpRunSettings,
        direction: directionIntoWind(
            jumpRunStart ||
                (QUERY_PARAMS.value.map_run_direction &&
                    !isMapRunCleared(QUERY_PARAMS.value))
                ? jumpRunSettings.direction
                : defaultJumpRunDirection,
        ),
    };
    const automaticGroup = placementGroup();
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
        if (!automaticStart || !leafletMap) return;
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
        if (!target || !calculation.velocity) return;
        savePositionedRun(
            target,
            automaticStart,
            automaticSettings,
            automaticGroup,
        );
        // Updating an existing run with the placement button keeps the user's
        // viewport, even when the updated paths extend outside it.
        if (preserveExistingView && jumpRunStart) return;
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
    /** Fit the current flight paths using the same view as automatic placement. */
    const fitJumpRunView = (run: PlannedJumpRun, animate: boolean) => {
        const leafletMap = leafletRef.current;
        const bounds = getJumpRunBounds(run, canopyWinds, landingCoordinates);
        if (leafletMap && bounds) flyToJumpRun(leafletMap, bounds, animate);
    };
    const canFitView = !!leafletInstance && !!jumpRunStart && !!jumpRunVelocity;
    const fitView = (animate: boolean = false) => {
        if (!jumpRunStart) return;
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
        if (previousFullWindow.current === fullWindow) return;
        previousFullWindow.current = fullWindow;
        if (!leafletInstance || leafletRef.current !== leafletInstance) return;
        leafletInstance.invalidateSize({ pan: false });
        fitView();
    }, [fullWindow, leafletInstance]);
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
        )
            return;
        lastAutomaticUpdate.current = automaticUpdateKey;
        positionAutomaticJumpRun();
    });
    const beginDirectionDrag = (
        pointer: Point,
    ): JumpRunDirectionGesture | null => {
        const map = leafletRef.current;
        if (!map || !jumpRunStart || !jumpers.length) return null;
        const center = jumpRunVelocity
            ? latLng(
                  jumpRunCoordinates(
                      jumpRunStart,
                      jumpRunSettings,
                      (jumpers.length - 1) / 2,
                      jumpRunVelocity.ground,
                  ),
              )
            : directionCenterKeyRef.current ===
                openingKey(jumpRunStart, jumpRunSettings, jumpers)
              ? directionCenterRef.current
              : null;
        if (!center) return null;
        const bounds = map.getContainer().getBoundingClientRect();
        let offset = pointer
            .subtract(point(bounds.left, bounds.top))
            .subtract(map.latLngToContainerPoint(center));
        // A drag starting near the pivot needs a stable rotation radius.
        if (offset.distanceTo(point(0, 0)) < 40) {
            const radians = (jumpRunSettings.direction * Math.PI) / 180;
            offset = point(Math.sin(radians) * 40, -Math.cos(radians) * 40);
        }
        return { direction: jumpRunSettings.direction, offset, center };
    };
    const aimJumpRunAt = (direction: number, center: LatLngLiteral) => {
        if (!Number.isFinite(direction)) return;
        disableAutomaticJumpRun();
        const settings = { ...jumpRunSettings, direction };
        const calculation = calculateJumpRun(freefallWinds, settings);
        // Keep the gesture's exit-sequence center fixed even when the new
        // heading changes ground speed, or passes through an infeasible track.
        const start = startForRunCenter(center, settings, jumpers, calculation);
        const opening =
            start && openingTargetForRun(start, settings, jumpers, calculation);
        // Retain the center so another drag can recover after releasing on
        // an infeasible heading, until a different edit or wind update occurs.
        directionCenterRef.current = center;
        directionCenterKeyRef.current = openingKey(
            start ?? jumpRunStart,
            settings,
            jumpers,
        );
        if (start && opening)
            savePositionedRun(opening, start, settings, jumpers);
        else setJumpRunSettings(settings);
    };
    const applyJumpers = (group: JumpRunJumper[]) => {
        disableAutomaticJumpRun();
        if (
            !jumpRunStart ||
            !jumpRunVelocity ||
            !group.length ||
            group.length === jumpers.length
        ) {
            setJumpers(group);
            return;
        }
        // Keep the exit-sequence center fixed as its length changes.
        const [lat, lng] = jumpRunCoordinates(
            jumpRunStart,
            jumpRunSettings,
            (jumpers.length - group.length) / 2,
            jumpRunVelocity.ground,
        );
        navigateQs(
            {
                ...writeMapQuery("map_run_start", { lat, lng }),
                ...writeMapQuery("map_jumpers", group),
            },
            { replace: true },
        );
    };
    const applyJumpRunSettings = (next: JumpRunSettings) => {
        disableAutomaticJumpRun();
        if (
            next.direction === jumpRunSettings.direction ||
            !jumpRunStart ||
            !jumpers.length
        ) {
            setJumpRunSettings(next);
            return;
        }
        // Canopy drift is independent of heading. Keeping the middle opening
        // fixed also keeps the middle predicted landing fixed as winds and
        // jumper profiles stay the same. Recalculate freefall for the new track.
        const pivot = currentOpeningTarget();
        const start = pivot
            ? startForOpeningTarget(
                  pivot,
                  next,
                  jumpers,
                  calculateJumpRun(freefallWinds, next),
              )
            : null;
        if (!start) {
            // There is no opening to derive for an infeasible heading. Retain
            // the last target so returning to a feasible heading can recover.
            openingTargetKeyRef.current = openingKey(
                jumpRunStart,
                next,
                jumpers,
            );
            setJumpRunSettings(next);
            return;
        }
        if (pivot) savePositionedRun(pivot, start, next, jumpers);
    };
    const jumperStarts =
        jumpRunStart && jumpRunVelocity
            ? Array.from({ length: jumperCount }, (_, index) =>
                  latLng(
                      jumpRunCoordinates(
                          jumpRunStart,
                          jumpRunSettings,
                          index,
                          jumpRunVelocity.ground,
                      ),
                  ),
              )
            : [];
    const freefallOffsets = jumpers.map((jumper) =>
        calculation.drift(jumper)?.at(-1),
    );
    const canopyOffsets = jumpers.map((jumper) =>
        getCanopyDrift(
            canopyWinds,
            jumper.openingHeight,
            jumpRunSettings.canopyDescentRateMps,
            CANOPY_PATTERN_HEIGHT,
        )?.at(-1),
    );
    const openingPositions = jumperStarts.map((start, index) => {
        const offset = freefallOffsets[index];
        return offset ? latLng(driftCoordinates(start, offset)) : null;
    });
    const openingDistances = jumpers.slice(1).map((_, index) => {
        const previous = openingPositions[index];
        const next = openingPositions[index + 1];
        return previous && next ? previous.distanceTo(next) : null;
    });

    const automaticRunMissing =
        automaticJumpRun &&
        !jumpRunStart &&
        !!landingCoordinates &&
        !isMapRunCleared(QUERY_PARAMS.value) &&
        !automaticStart;
    const unavailableSettings = automaticRunMissing
        ? automaticSettings
        : jumpRunSettings;
    const unavailableCalculation = automaticRunMissing
        ? calculateAutomaticRun(freefallWinds, automaticSettings)
        : calculation;
    const jumpRunError =
        placementUnavailable ||
        (jumpRunStart && !jumpRunVelocity) ||
        automaticRunMissing
            ? t(
                  !getWindAtHeight(
                      freefallWinds,
                      unavailableSettings.exitHeight,
                  )
                      ? "map.jumpRunWindMissing"
                      : !unavailableCalculation.velocity
                        ? "map.jumpRunTrackInfeasible"
                        : placementUnavailable === "landing" ||
                            automaticRunMissing
                          ? "map.automaticRunUnavailable"
                          : "map.jumpRunUnavailable",
              )
            : "";

    const changeAutomaticJumpRun = (checked: boolean) => {
        setAutomaticJumpRun(checked);
        if (checked) {
            lastAutomaticUpdate.current = null;
            if (!jumpRunStart)
                navigateQs(writeMapQuery("map_run_start", undefined), {
                    replace: true,
                });
            positionAutomaticJumpRun();
        }
    };

    const clearRun = () => {
        openingTargetRef.current = null;
        setJumpRunSettings({
            ...jumpRunSettings,
            direction: defaultJumpRunDirection,
        });
        setJumpRunStart(null);
        leaveDirectionMode();
    };
    const clear = () => {
        disableAutomaticJumpRun();
        setPlacementUnavailable(null);
        clearRun();
        setJumpers([{ ...DEFAULT_JUMPER }]);
    };
    const undo = () => {
        disableAutomaticJumpRun();
        if (jumperCount > 1) applyJumpers(jumpers.slice(0, -1));
        else clearRun();
    };

    return {
        jumpRunStart,
        jumpRunSettings,
        jumpRunVelocity,
        jumpers,
        nextJumper,
        setNextJumper,
        jumperCount,
        defaultJumperCount,
        jumperStarts,
        openingPositions,
        openingDistances,
        canopyOffsets,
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
        jumpRunError,
        placementUnavailable,
        canFitView,
        fitView,
        intoWindDirection,
        beginDirectionDrag,
        aimJumpRunAt,
        positionJumpRunAt,
        applyJumpers,
        applyJumpRunSettings,
        clear,
        undo,
    };
}
