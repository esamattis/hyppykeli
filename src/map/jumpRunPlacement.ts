import { startForAutomaticRun } from "#app/map/automaticPlacement.ts";
import {
    openingTargetForRun,
    startForOpeningTarget,
    startForRunCenter,
} from "#app/map/jumpRun.ts";
import { DEFAULT_JUMPER } from "#app/map/useJumpRunState.ts";
import { toRadians } from "#app/shared/angles.ts";
import type {
    JumpRunCalculation,
    JumpRunJumper,
    JumpRunPlacement,
    JumpRunSettings,
    MapWindLevel,
    WindAtHeight,
} from "#app/map/types.ts";
import type { LatLngLiteral } from "leaflet";

/**
 * The jumpers to place. A new run that has not been edited gets the dropzone's
 * default group size.
 */
export function getPlacementGroup({
    jumpRunStart,
    jumpers,
    nextJumper,
    defaultJumperCount,
}: {
    jumpRunStart: LatLngLiteral | null;
    jumpers: JumpRunJumper[];
    nextJumper: JumpRunJumper;
    defaultJumperCount: number;
}): JumpRunJumper[] {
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
}

/**
 * Wind directions describe where the wind comes from. Pick the end of the
 * configured axis with a headwind; keep the axis in a crosswind.
 */
export function directionIntoWind(
    direction: number,
    wind: Pick<MapWindLevel, "speed" | "direction">,
) {
    const isBlowing = wind.speed !== null && wind.speed > 0;
    if (!isBlowing || wind.direction === null) {
        return direction;
    }

    const headwind = Math.cos(toRadians(direction - wind.direction));
    return headwind < -1e-10 ? (direction + 180) % 360 : direction;
}

/** Find the run that puts the chosen point of the jump on the target. */
export function planJumpRunAt(
    target: LatLngLiteral,
    placement: JumpRunPlacement,
    settings: JumpRunSettings,
    group: JumpRunJumper[],
    calculation: JumpRunCalculation,
    canopyWinds: WindAtHeight[],
) {
    const startForPlacement = () => {
        switch (placement) {
            case "landing":
                return startForAutomaticRun(
                    target,
                    settings,
                    group,
                    calculation,
                    canopyWinds,
                );
            case "center":
                return startForRunCenter(target, settings, group, calculation);
            case "opening":
                return startForOpeningTarget(
                    target,
                    settings,
                    group,
                    calculation,
                );
        }
    };

    const start = startForPlacement();

    const openingTarget =
        placement === "opening"
            ? target
            : start && openingTargetForRun(start, settings, group, calculation);

    return { start, openingTarget };
}
