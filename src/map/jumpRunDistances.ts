import { driftCoordinates } from "#app/map/freefall.ts";
import { latLng } from "leaflet";
import type { JumpRun } from "#app/map/useJumpRun.ts";

/** Horizontal distance from each jumper's exit to their opening. */
export function getFreefallDistances({
    jumperStarts,
    openingPositions,
}: JumpRun) {
    return openingPositions.map((opening, index) => {
        const exit = jumperStarts[index];
        return exit && opening ? exit.distanceTo(opening) : null;
    });
}

/** Distance each canopy travels from its opening. */
export function getCanopyDistances({
    canopyOffsets,
    openingPositions,
}: JumpRun) {
    return canopyOffsets.map((offset, index) => {
        const opening = openingPositions[index];
        return opening && offset
            ? opening.distanceTo(latLng(driftCoordinates(opening, offset)))
            : null;
    });
}

/** Ground distance from the first exit to the last one. */
export function getJumpRunLength({
    jumpRunStart,
    jumpRunVelocity,
    jumpRunSettings,
    jumpers,
}: JumpRun) {
    const jumperCount = jumpers.length;
    if (!jumpRunStart || !jumpRunVelocity || jumperCount <= 0) {
        return null;
    }

    const groundSpeed = Math.hypot(
        jumpRunVelocity.ground.east,
        jumpRunVelocity.ground.north,
    );

    return groundSpeed * jumpRunSettings.separationSeconds * (jumperCount - 1);
}
