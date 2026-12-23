import { CANOPY_PATTERN_HEIGHT, getCanopyDrift } from "#app/map/canopy.ts";
import { driftCoordinates, jumpRunCoordinates } from "#app/map/freefall.ts";
import { latLng } from "leaflet";
import type {
    JumpRunCalculation,
    JumpRunJumper,
    JumpRunSettings,
    WindAtHeight,
} from "#app/map/types.ts";
import type { LatLngLiteral } from "leaflet";

/** Each jumper's exit and opening positions and canopy drift along the run. */
export function getJumpRunPaths(
    start: LatLngLiteral | null,
    settings: JumpRunSettings,
    jumpers: JumpRunJumper[],
    calculation: JumpRunCalculation,
    canopyWinds: WindAtHeight[],
) {
    const { velocity } = calculation;

    const jumperStarts =
        start && velocity
            ? Array.from({ length: jumpers.length }, (_, index) =>
                  latLng(
                      jumpRunCoordinates(
                          start,
                          settings,
                          index,
                          velocity.ground,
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
            settings.canopyDescentRateMps,
            CANOPY_PATTERN_HEIGHT,
        )?.at(-1),
    );

    const openingPositions = jumperStarts.map((exit, index) => {
        const offset = freefallOffsets[index];
        return offset ? latLng(driftCoordinates(exit, offset)) : null;
    });

    /** Metres between each opening and the next one. */
    const openingDistances = jumpers.slice(1).map((_, index) => {
        const previous = openingPositions[index];
        const next = openingPositions[index + 1];
        return previous && next ? previous.distanceTo(next) : null;
    });

    return { jumperStarts, openingPositions, openingDistances, canopyOffsets };
}
