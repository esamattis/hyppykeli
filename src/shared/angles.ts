/** Angles in degrees at the boundaries, radians for trigonometry. */

export function toRadians(degrees: number) {
    return (degrees * Math.PI) / 180;
}

export function toDegrees(radians: number) {
    return (radians * 180) / Math.PI;
}

/** Wrap any bearing to the range 0 (inclusive) to 360 (exclusive). */
export function normalizeDegrees(degrees: number) {
    return ((degrees % 360) + 360) % 360;
}
