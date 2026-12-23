import {
    CANOPY_PATTERN_HEIGHT,
    getCanopyDrift,
    getCanopyReach,
} from "#app/map/canopy.ts";
import { driftCoordinates, jumpRunCoordinates } from "#app/map/freefall.ts";
import { landingTargetForRun } from "#app/map/jumpRun.ts";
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
    { start, settings, group, calculation }: PlannedJumpRun,
    canopyWinds: WindAtHeight[],
    landingCoordinates: LatLngLiteral | null,
): LatLngBounds | null {
    if (!calculation.velocity) return null;
    const bounds = latLngBounds([start]);
    if (landingCoordinates) bounds.extend(landingCoordinates);
    const landing = landingTargetForRun(
        start,
        settings,
        group,
        calculation,
        canopyWinds,
    );
    if (landing) bounds.extend(landing);
    for (const [index, jumper] of group.entries()) {
        const exit = latLng(
            jumpRunCoordinates(
                start,
                settings,
                index,
                calculation.velocity.ground,
            ),
        );
        bounds.extend(exit);
        const freefall = calculation
            .drift(jumper)
            ?.map((offset) => driftCoordinates(exit, offset));
        for (const position of freefall ?? []) bounds.extend(position);
        const opening = freefall?.at(-1);
        if (!opening) continue;
        const canopy = getCanopyDrift(
            canopyWinds,
            jumper.openingHeight,
            settings.canopyDescentRateMps,
            CANOPY_PATTERN_HEIGHT,
        );
        for (const offset of canopy ?? [])
            bounds.extend(driftCoordinates(latLng(opening), offset));
        const reach = getCanopyReach(
            canopyWinds,
            jumper.openingHeight,
            settings.canopyGlideRatio,
            settings.canopyDescentRateMps,
        );
        if (landing && reach) {
            const center = latLng(
                driftCoordinates(landing, {
                    height: 0,
                    ...reach,
                }),
            );
            for (const offset of [
                { east: reach.radius, north: 0 },
                { east: -reach.radius, north: 0 },
                { east: 0, north: reach.radius },
                { east: 0, north: -reach.radius },
            ])
                bounds.extend(
                    driftCoordinates(center, {
                        height: 0,
                        ...offset,
                    }),
                );
        }
    }
    return bounds;
}

/** Fly to the bounds, leaving room for the controls around them. */
export function flyToJumpRun(
    leafletMap: LeafletMap,
    bounds: LatLngBounds,
    animate: boolean,
) {
    const size = leafletMap.getSize();
    // Keep at least half of each dimension available for the flight paths.
    const padding = Math.min(size.x >= 900 ? 200 : 75, size.x / 4, size.y / 4);
    leafletMap.flyToBounds(bounds, {
        padding: [padding, padding],
        animate:
            animate && !matchMedia("(prefers-reduced-motion: reduce)").matches,
        duration: 0.5,
    });
}
