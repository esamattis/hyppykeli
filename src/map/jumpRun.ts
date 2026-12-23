import { CANOPY_PATTERN_HEIGHT, getCanopyDrift } from "#app/map/canopy.ts";
import {
    driftCoordinates,
    getFreefallDrift,
    getJumpRunVelocity,
    jumpRunCoordinates,
} from "#app/map/freefall.ts";
import type {
    JumpRunJumper,
    JumpRunSettings,
    JumpRunCalculation,
    WindAtHeight,
    FreefallDriftPoint,
    WindVector,
} from "#app/map/types.ts";
import type { LatLngLiteral } from "leaflet";

const position = ([lat, lng]: [number, number]) => ({ lat, lng });

/** Cache only the current wind/aircraft calculation, with one path per jumper profile. */
export function createJumpRunCalculator() {
    let previousKey = "";
    let previous: JumpRunCalculation | undefined;
    return (
        winds: WindAtHeight[],
        settings: JumpRunSettings,
    ): JumpRunCalculation => {
        const key = JSON.stringify([
            winds,
            settings.direction,
            settings.speedKmh,
            settings.exitHeight,
        ]);
        if (previous && key === previousKey) {
            return previous;
        }

        const velocity = getJumpRunVelocity(winds, settings);
        const paths = new Map<string, FreefallDriftPoint[] | null>();
        previousKey = key;

        previous = {
            velocity,
            drift(jumper) {
                const profile = `${jumper.speedKmh}/${jumper.openingHeight}`;
                if (!paths.has(profile)) {
                    paths.set(
                        profile,
                        velocity
                            ? getFreefallDrift(
                                  winds,
                                  settings.exitHeight,
                                  jumper.speedKmh,
                                  jumper.openingHeight,
                                  velocity.air,
                              )
                            : null,
                    );
                }

                return paths.get(profile) ?? null;
            },
        };

        return previous;
    };
}

/** First-exit position that puts the middle of the exit sequence on the target. */
export function startForRunCenter(
    target: LatLngLiteral,
    settings: JumpRunSettings,
    group: JumpRunJumper[],
    calculation: JumpRunCalculation,
): LatLngLiteral | null {
    const { velocity } = calculation;
    if (!velocity || !group.length) {
        return null;
    }

    const middleIndex = (group.length - 1) / 2;
    return exitPosition(target, settings, -middleIndex, velocity.ground);
}

/** First-exit position that puts the middle openings on the target. */
export function startForOpeningTarget(
    target: LatLngLiteral,
    settings: JumpRunSettings,
    group: JumpRunJumper[],
    calculation: JumpRunCalculation,
): LatLngLiteral | null {
    const { velocity } = calculation;
    if (!velocity || !group.length) {
        return null;
    }

    const openingOffsets = middleIndexes(group.length)
        .flatMap((index) => group[index] ?? [])
        .map(
            (jumper) =>
                calculation.drift(jumper)?.at(-1) ?? { east: 0, north: 0 },
        );
    if (!openingOffsets.length) {
        return null;
    }

    const middleExit = driftPosition(target, {
        height: 0,
        east: -average(openingOffsets.map((offset) => offset.east)),
        north: -average(openingOffsets.map((offset) => offset.north)),
    });

    const middleIndex = (group.length - 1) / 2;
    return exitPosition(middleExit, settings, -middleIndex, velocity.ground);
}

/** Where the middle of the group opens for an existing run. */
export function openingTargetForRun(
    start: LatLngLiteral,
    settings: JumpRunSettings,
    group: JumpRunJumper[],
    calculation: JumpRunCalculation,
): LatLngLiteral | null {
    const { velocity } = calculation;
    if (!velocity || !group.length) {
        return null;
    }

    const openings = middleIndexes(group.length).flatMap((index) => {
        const jumper = group[index];
        const freefall = jumper && calculation.drift(jumper)?.at(-1);
        if (!freefall) {
            return [];
        }

        const exit = exitPosition(start, settings, index, velocity.ground);
        return [driftPosition(exit, freefall)];
    });

    return openings.length ? averagePosition(openings) : null;
}

/**
 * Middle predicted position at landing pattern entry (300 m), using the same
 * freefall and canopy paths as the map.
 * For an even group, use the midpoint of the two middle landings.
 */
export function landingTargetForRun(
    start: LatLngLiteral,
    settings: JumpRunSettings,
    group: JumpRunJumper[],
    calculation: JumpRunCalculation,
    canopyWinds: WindAtHeight[],
): LatLngLiteral | null {
    const { velocity } = calculation;
    if (!velocity || !group.length) {
        return null;
    }

    const landingPosition = (index: number): LatLngLiteral | null => {
        const jumper = group[index];
        if (!jumper) {
            return null;
        }

        const freefall = calculation.drift(jumper)?.at(-1);
        const canopy = getCanopyDrift(
            canopyWinds,
            jumper.openingHeight,
            settings.canopyDescentRateMps,
            CANOPY_PATTERN_HEIGHT,
        )?.at(-1);
        if (!freefall || !canopy) {
            return null;
        }

        const exit = exitPosition(start, settings, index, velocity.ground);
        const opening = driftPosition(exit, freefall);
        return driftPosition(opening, canopy);
    };

    const landings: LatLngLiteral[] = [];
    for (const index of middleIndexes(group.length)) {
        const landing = landingPosition(index);
        if (!landing) {
            return null;
        }

        landings.push(landing);
    }

    return averagePosition(landings);
}

/** The middle index of a non-empty group, or both middle ones of an even group. */
function middleIndexes(count: number) {
    const middle = (count - 1) / 2;
    return [...new Set([Math.floor(middle), Math.ceil(middle)])];
}

function average(values: number[]) {
    return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function averagePosition(positions: LatLngLiteral[]): LatLngLiteral {
    return {
        lat: average(positions.map((point) => point.lat)),
        lng: average(positions.map((point) => point.lng)),
    };
}

function driftPosition(
    start: LatLngLiteral,
    offset: FreefallDriftPoint,
): LatLngLiteral {
    return position(driftCoordinates(start, offset));
}

function exitPosition(
    start: LatLngLiteral,
    settings: JumpRunSettings,
    index: number,
    groundVelocity: WindVector,
): LatLngLiteral {
    return position(jumpRunCoordinates(start, settings, index, groundVelocity));
}
