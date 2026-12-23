import { integrateWindDrift } from "#app/map/freefall.ts";
import type {
    WindAtHeight,
    FreefallDriftPoint,
    CanopyReachArea,
} from "#app/map/types.ts";

export const DEFAULT_CANOPY_DESCENT_RATE_MPS = 5;
export const DEFAULT_CANOPY_GLIDE_RATIO = 3;
export const CANOPY_PATTERN_HEIGHT = 300;

/**
 * Integrate canopy drift from opening to a target height using interpolated wind vectors.
 * Offsets are metres east/north of the opening position.
 * @param winds Descending altitude order, including ground.
 * @param descentRateMps Constant downward speed in metres per second.
 * @param targetHeight Descent endpoint above the dropzone, in metres.
 */
export function getCanopyDrift(
    winds: WindAtHeight[],
    openingHeight: number,
    descentRateMps: number = DEFAULT_CANOPY_DESCENT_RATE_MPS,
    targetHeight: number = 0,
): FreefallDriftPoint[] | null {
    const validOpeningHeight =
        Number.isFinite(openingHeight) && openingHeight > 0;

    const validTargetHeight =
        Number.isFinite(targetHeight) &&
        targetHeight >= 0 &&
        targetHeight < openingHeight;

    const validDescentRate =
        Number.isFinite(descentRateMps) && descentRateMps > 0;

    const reachesGround = winds.at(-1)?.height === 0;
    if (
        !validOpeningHeight ||
        !validTargetHeight ||
        !validDescentRate ||
        !reachesGround
    ) {
        return null;
    }

    return integrateWindDrift(
        winds,
        openingHeight,
        targetHeight,
        descentRateMps,
    );
}

/**
 * Reachable opening positions relative to a landing target. Constant glide and
 * sink rates with unrestricted steering give a disc shifted against wind drift.
 * Wind is assumed horizontally uniform; descent stops at landing pattern entry.
 * @param winds Descending altitude order, including ground.
 * @param openingHeight Height above the dropzone in metres.
 * @param glideRatio Horizontal air distance per metre descended.
 */
export function getCanopyReach(
    winds: WindAtHeight[],
    openingHeight: number,
    glideRatio: number,
    descentRateMps: number,
): CanopyReachArea | null {
    const radius = (openingHeight - CANOPY_PATTERN_HEIGHT) * glideRatio;
    return getReachArea(winds, {
        fromHeight: openingHeight,
        toHeight: CANOPY_PATTERN_HEIGHT,
        radius,
        glideRatio,
        descentRateMps,
    });
}

/** A disc of the given still-air radius, shifted against the wind drift. */
export function getReachArea(
    winds: WindAtHeight[],
    {
        fromHeight,
        toHeight,
        radius,
        glideRatio,
        descentRateMps,
    }: {
        fromHeight: number;
        toHeight: number;
        radius: number;
        glideRatio: number;
        descentRateMps: number;
    },
): CanopyReachArea | null {
    const validGlideRatio = Number.isFinite(glideRatio) && glideRatio > 0;
    if (!validGlideRatio || !Number.isFinite(radius)) {
        return null;
    }

    const drift = getCanopyDrift(
        winds,
        fromHeight,
        descentRateMps,
        toHeight,
    )?.at(-1);

    return drift ? { east: -drift.east, north: -drift.north, radius } : null;
}
