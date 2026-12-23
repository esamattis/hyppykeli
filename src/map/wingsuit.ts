import { getCanopyReach, getReachArea } from "#app/map/canopy.ts";
import type {
    JumpRunSettings,
    WindAtHeight,
    CanopyReachArea,
} from "#app/map/types.ts";

export const DEFAULT_WINGSUIT_GLIDE_RATIO = 1.6;
export const DEFAULT_WINGSUIT_DESCENT_RATE_MPS = 80 / 3.6;
const WINGSUIT_EXIT_TURN_SECONDS = 15;

/**
 * Estimated exit positions that can reach an opening target at constant sink
 * rate, reserving the first 15 seconds for exit and turning with no useful glide.
 * Wind drift applies throughout; subsequent glide assumes unrestricted steering
 * and horizontally uniform winds.
 * @param winds Descending altitude order, including ground.
 */
export function getWingsuitReach(
    winds: WindAtHeight[],
    exitHeight: number,
    openingHeight: number,
    glideRatio: number,
    descentRateMps: number,
): CanopyReachArea | null {
    const glideHeight = Math.max(
        0,
        exitHeight -
            openingHeight -
            descentRateMps * WINGSUIT_EXIT_TURN_SECONDS,
    );

    return getReachArea(winds, {
        fromHeight: exitHeight,
        toHeight: openingHeight,
        radius: glideHeight * glideRatio,
        glideRatio,
        descentRateMps,
    });
}

/**
 * Exit positions that can reach any opening position inside the canopy reach
 * circle. Combining the two discs adds their radii and wind offsets.
 * @returns Offset relative to the landing target.
 */
export function getWingsuitCanopyReach(
    winds: WindAtHeight[],
    openingHeight: number,
    settings: JumpRunSettings,
): CanopyReachArea | null {
    const canopy = getCanopyReach(
        winds,
        openingHeight,
        settings.canopyGlideRatio,
        settings.canopyDescentRateMps,
    );

    const wingsuit = getWingsuitReach(
        winds,
        settings.exitHeight,
        openingHeight,
        settings.wingsuitGlideRatio,
        settings.wingsuitDescentRateMps,
    );
    if (!canopy || !wingsuit) {
        return null;
    }

    const area = {
        east: canopy.east + wingsuit.east,
        north: canopy.north + wingsuit.north,
        radius: canopy.radius + wingsuit.radius,
    };

    return Object.values(area).every(Number.isFinite) ? area : null;
}
