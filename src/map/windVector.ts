import { normalizeDegrees, toDegrees, toRadians } from "#app/shared/angles.ts";
import type { MapWindLevel, WindVector } from "#app/map/types.ts";

type WindReading = Pick<MapWindLevel, "speed" | "direction">;

/** Below this speed (m/s) a vector's bearing is only rounding error. */
const CALM_SPEED = 1e-10;

/**
 * Convert a reading to the direction the air moves; readings tell where the
 * wind comes from. A calm reading needs no bearing.
 * @returns null when the speed or a needed bearing is missing or invalid.
 */
export function toWindVector({
    speed,
    direction,
}: WindReading): WindVector | null {
    if (speed === null || !Number.isFinite(speed) || speed < 0) {
        return null;
    }

    if (speed === 0) {
        return { east: 0, north: 0 };
    }

    if (direction === null || !Number.isFinite(direction)) {
        return null;
    }

    const radians = toRadians(direction);
    return {
        east: -Math.sin(radians) * speed,
        north: -Math.cos(radians) * speed,
    };
}

/** The inverse of toWindVector. A calm wind has no bearing. */
export function toWindReading({ east, north }: WindVector) {
    const speed = Math.hypot(east, north);
    if (speed <= CALM_SPEED) {
        return { speed: 0, direction: null };
    }

    return {
        speed,
        direction: normalizeDegrees(toDegrees(Math.atan2(-east, -north))),
    };
}

/** Interpolate components, so that bearings turn correctly across north. */
export function interpolateWind(
    from: WindVector,
    to: WindVector,
    fraction: number,
): WindVector {
    return {
        east: from.east + fraction * (to.east - from.east),
        north: from.north + fraction * (to.north - from.north),
    };
}
