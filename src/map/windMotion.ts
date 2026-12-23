import { toRadians } from "#app/shared/angles.ts";
import type { MapWindLevel } from "#app/map/types.ts";

/** How long particles take to turn towards a changed wind. */
const TRANSITION_SECONDS = 0.3;

export interface MapWindMotion {
    x: number;
    y: number;
    pixelsPerSecond: number;
    length: number;
}

export function getMapWindMotion({
    speed,
    direction,
}: MapWindLevel): MapWindMotion | null {
    if (
        speed === null ||
        direction === null ||
        !Number.isFinite(speed) ||
        !Number.isFinite(direction) ||
        speed <= 0
    ) {
        return null;
    }

    // Meteorological bearings describe where wind comes from. Canvas y grows
    // southwards, so a northerly wind travels down and an easterly wind left.
    const radians = toRadians(direction);
    return {
        x: -Math.sin(radians),
        y: Math.cos(radians),
        pixelsPerSecond: speed * 3,
        length: 10 + speed * 3,
    };
}

/** Ease the drawn motion towards the latest wind, one frame at a time. */
export function createWindTransition(initial: MapWindMotion | null) {
    let motion = initial;
    let target = initial;
    let start = initial;
    let transitionTime = TRANSITION_SECONDS;

    return {
        current: () => motion,
        advance(
            latest: MapWindMotion | null,
            elapsed: number,
            immediate: boolean,
        ) {
            if (target !== latest) {
                target = latest;
                start = motion;
                transitionTime = 0;
            }

            if (!start || !target || immediate) {
                motion = target;
                start = target;
                transitionTime = TRANSITION_SECONDS;
            } else if (transitionTime >= TRANSITION_SECONDS) {
                motion = target;
            } else {
                transitionTime = Math.min(
                    TRANSITION_SECONDS,
                    transitionTime + elapsed,
                );

                const progress = transitionTime / TRANSITION_SECONDS;
                motion = interpolateMotion(start, target, progress);
            }

            return motion;
        },
    };
}

function interpolateMotion(
    start: MapWindMotion,
    target: MapWindMotion,
    progress: number,
): MapWindMotion {
    if (progress === 1) {
        return target;
    }

    const eased = progress * progress * (3 - 2 * progress);
    const startAngle = Math.atan2(start.y, start.x);
    const targetAngle = Math.atan2(target.y, target.x);

    // Signed shortest turn also handles bearings across north.
    const turn = Math.atan2(
        Math.sin(targetAngle - startAngle),
        Math.cos(targetAngle - startAngle),
    );

    const angle = startAngle + turn * eased;

    return {
        x: Math.cos(angle),
        y: Math.sin(angle),
        pixelsPerSecond:
            start.pixelsPerSecond +
            (target.pixelsPerSecond - start.pixelsPerSecond) * eased,
        length: start.length + (target.length - start.length) * eased,
    };
}
