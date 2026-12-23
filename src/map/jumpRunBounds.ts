import {
    CANOPY_PATTERN_HEIGHT,
    getCanopyDrift,
    getCanopyReach,
} from "#app/map/canopy.ts";
import { driftCoordinates, jumpRunCoordinates } from "#app/map/freefall.ts";
import { landingTargetForRun } from "#app/map/jumpRun.ts";
import { prefersReducedMotion } from "#app/map/navigation.ts";
import { latLng, latLngBounds } from "leaflet";
import type {
    WindAtHeight,
    JumpRunCalculation,
    JumpRunJumper,
    JumpRunSettings,
} from "#app/map/types.ts";
import type { LatLngBounds, LatLngLiteral, Map as LeafletMap } from "leaflet";

export interface PlannedJumpRun {
    start: LatLngLiteral;
    settings: JumpRunSettings;
    group: JumpRunJumper[];
    calculation: JumpRunCalculation;
}

/** Bounds of the flight paths, landing areas and the configured landing point. */
export function getJumpRunBounds(
    run: PlannedJumpRun,
    canopyWinds: WindAtHeight[],
    landingCoordinates: LatLngLiteral | null,
): LatLngBounds | null {
    const { start, settings, group, calculation } = run;
    const { velocity } = calculation;
    if (!velocity) {
        return null;
    }

    const bounds = latLngBounds([start]);
    if (landingCoordinates) {
        bounds.extend(landingCoordinates);
    }

    const landing = landingTargetForRun(
        start,
        settings,
        group,
        calculation,
        canopyWinds,
    );
    if (landing) {
        bounds.extend(landing);
    }

    for (const [index, jumper] of group.entries()) {
        const exit = latLng(
            jumpRunCoordinates(start, settings, index, velocity.ground),
        );

        bounds.extend(exit);

        const freefall = calculation
            .drift(jumper)
            ?.map((offset) => driftCoordinates(exit, offset));

        for (const position of freefall ?? []) {
            bounds.extend(position);
        }

        const opening = freefall?.at(-1);
        if (!opening) {
            continue;
        }

        extendWithCanopyFlight(
            bounds,
            latLng(opening),
            jumper,
            settings,
            canopyWinds,
        );

        if (landing) {
            extendWithReach(bounds, landing, jumper, settings, canopyWinds);
        }
    }

    return bounds;
}

function extendWithCanopyFlight(
    bounds: LatLngBounds,
    opening: LatLngLiteral,
    jumper: JumpRunJumper,
    settings: JumpRunSettings,
    canopyWinds: WindAtHeight[],
) {
    const canopy = getCanopyDrift(
        canopyWinds,
        jumper.openingHeight,
        settings.canopyDescentRateMps,
        CANOPY_PATTERN_HEIGHT,
    );

    for (const offset of canopy ?? []) {
        bounds.extend(driftCoordinates(opening, offset));
    }
}

/** Include the area from which the jumper can reach the landing position. */
function extendWithReach(
    bounds: LatLngBounds,
    landing: LatLngLiteral,
    jumper: JumpRunJumper,
    settings: JumpRunSettings,
    canopyWinds: WindAtHeight[],
) {
    const reach = getCanopyReach(
        canopyWinds,
        jumper.openingHeight,
        settings.canopyGlideRatio,
        settings.canopyDescentRateMps,
    );
    if (!reach) {
        return;
    }

    const center = latLng(
        driftCoordinates(landing, {
            height: 0,
            ...reach,
        }),
    );

    const edges = [
        { east: reach.radius, north: 0 },
        { east: -reach.radius, north: 0 },
        { east: 0, north: reach.radius },
        { east: 0, north: -reach.radius },
    ];
    for (const offset of edges) {
        bounds.extend(driftCoordinates(center, { height: 0, ...offset }));
    }
}

/** Fly to the bounds, leaving room for the controls around them. */
export function flyToJumpRun(
    leafletMap: LeafletMap,
    bounds: LatLngBounds,
    animate: boolean,
) {
    const size = leafletMap.getSize();
    const preferredPadding = size.x >= 900 ? 200 : 75;
    // Keep at least half of each dimension available for the flight paths.
    const padding = Math.min(preferredPadding, size.x / 4, size.y / 4);

    leafletMap.flyToBounds(bounds, {
        padding: [padding, padding],
        animate: animate && !prefersReducedMotion(),
        duration: 0.5,
    });
}
