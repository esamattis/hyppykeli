import type {
    FreefallDriftPoint,
    JumpRunSettings,
    WindVector,
    WindAtHeight,
    JumpRunVelocity,
} from "#app/map/types.ts";
import type { LatLngLiteral } from "leaflet";
import { toDegrees, toRadians } from "#app/shared/angles.ts";

interface FreefallMotion extends FreefallDriftPoint {
    eastSpeed: number;
    northSpeed: number;
    downSpeed: number;
}

type Derivative = (state: FreefallMotion) => FreefallMotion;

const GRAVITY = 9.80665;

export const EARTH_RADIUS_METRES = 6371000;
export const FREEFALL_EXIT = 4000;
export const FREEFALL_OPENING = 800;
export const FREEFALL_SPEED = 180 / 3.6;

/**
 * Estimate wind-only drift at constant descent speed, or simulate a jump exit
 * with gravity and drag when the aircraft exit velocity is supplied.
 * Offsets are metres east/north of exit; bearings are meteorological (from).
 * @param winds Descending heights above the dropzone.
 * @param exitVelocity Initial air-relative velocity (m/s); enables
 * a descent from zero vertical speed with drag acting on the full velocity vector.
 */
export function getFreefallDrift(
    winds: WindAtHeight[],
    exitHeight: number = FREEFALL_EXIT,
    speedKmh: number = FREEFALL_SPEED * 3.6,
    openingHeight: number = FREEFALL_OPENING,
    exitVelocity?: WindVector,
): FreefallDriftPoint[] | null {
    const validExitHeight =
        Number.isFinite(exitHeight) && exitHeight > openingHeight;

    const validOpeningHeight =
        Number.isFinite(openingHeight) && openingHeight >= FREEFALL_OPENING;

    const validSpeed = Number.isFinite(speedKmh) && speedKmh > 0;
    const validExitVelocity =
        !exitVelocity ||
        (Number.isFinite(exitVelocity.east) &&
            Number.isFinite(exitVelocity.north));
    if (
        !validExitHeight ||
        !validOpeningHeight ||
        !validSpeed ||
        !validExitVelocity ||
        !hasDescendingWindHeights(winds) ||
        !hasWindForDescent(winds, exitHeight, openingHeight)
    ) {
        return null;
    }

    const fallSpeed = speedKmh / 3.6;
    if (exitVelocity) {
        return getJumpDrift(
            winds,
            exitHeight,
            fallSpeed,
            openingHeight,
            exitVelocity,
        );
    }

    return getConstantSpeedDrift(winds, exitHeight, fallSpeed, openingHeight);
}

/**
 * Validate every level whose nearest-height region intersects the descent.
 * Keep the full profile so unused neighbours still define its boundaries.
 */
function hasWindForDescent(
    winds: WindAtHeight[],
    exitHeight: number,
    openingHeight: number,
) {
    return winds.every((wind, index) => {
        const { top, bottom } = getLevelRegion(winds, index, wind);
        const isUsed = top >= openingHeight && bottom <= exitHeight;
        if (!isUsed) {
            return true;
        }

        const height = Math.min(
            exitHeight,
            Math.max(openingHeight, wind.height),
        );
        return getWindAtHeight(winds, height) !== null;
    });
}

/** Altitude range where the level is the nearest one. */
function getLevelRegion(
    winds: WindAtHeight[],
    index: number,
    wind: WindAtHeight,
) {
    const above = winds[index - 1];
    const below = winds[index + 1];
    return {
        top: above ? (above.height + wind.height) / 2 : Infinity,
        bottom: below ? (below.height + wind.height) / 2 : -Infinity,
    };
}

/** Integrate wind drift over a descent at constant vertical speed. */
function getConstantSpeedDrift(
    winds: WindAtHeight[],
    exitHeight: number,
    fallSpeed: number,
    openingHeight: number,
): FreefallDriftPoint[] | null {
    const path = [{ height: exitHeight, east: 0, north: 0 }];
    let east = 0;
    let north = 0;
    for (let height = exitHeight; height > openingHeight;) {
        const boundary = getNextWindBoundary(winds, height);
        const nextHeight = Math.max(height - 100, boundary, openingHeight);
        const wind = getWindAtHeight(winds, (height + nextHeight) / 2);
        if (!wind) {
            return null;
        }

        const seconds = (height - nextHeight) / fallSpeed;
        east += wind.east * seconds;
        north += wind.north * seconds;
        path.push({ height: nextHeight, east, north });
        height = nextHeight;
    }

    return path;
}

/**
 * Simulate a level-aircraft exit using gravity and quadratic drag. The selected
 * freefall speed calibrates the drag coefficient as terminal vertical speed.
 * Positions and velocities are relative to the ground; drag uses the local
 * air-relative velocity, so changing winds accelerate the jumper gradually.
 */
function getJumpDrift(
    winds: WindAtHeight[],
    exitHeight: number,
    terminalSpeed: number,
    openingHeight: number,
    exitVelocity: WindVector,
): FreefallDriftPoint[] | null {
    const drag = GRAVITY / terminalSpeed ** 2;
    const exitWind = getWindAtHeight(winds, exitHeight);
    if (!exitWind) {
        return null;
    }

    let motion: FreefallMotion = {
        height: exitHeight,
        east: 0,
        north: 0,
        eastSpeed: exitVelocity.east + exitWind.east,
        northSpeed: exitVelocity.north + exitWind.north,
        downSpeed: 0,
    };
    const derivative = createDerivative(winds, openingHeight, drag);
    const path = [{ height: exitHeight, east: 0, north: 0 }];
    let elapsed = 0;
    let nextSample = 0.25;
    // Bound work for implausibly slow or extreme speeds supplied in shared URLs.
    for (let iteration = 0; iteration < 100000; iteration++) {
        const wind = getWindAtHeight(winds, motion.height);
        if (!wind) {
            return null;
        }

        const relativeSpeed = Math.hypot(
            motion.eastSpeed - wind.east,
            motion.northSpeed - wind.north,
            motion.downSpeed,
        );

        const seconds = Math.min(
            0.05,
            0.2 / (drag * Math.max(relativeSpeed, terminalSpeed)),
        );

        const next = rungeKuttaStep(derivative, motion, seconds);
        if (next.height <= openingHeight) {
            const opening = findOpening(
                derivative,
                motion,
                seconds,
                openingHeight,
            );

            path.push({
                height: openingHeight,
                east: opening.east,
                north: opening.north,
            });

            return path;
        }

        motion = next;
        elapsed += seconds;
        if (elapsed >= nextSample - 1e-9) {
            path.push({
                height: motion.height,
                east: motion.east,
                north: motion.north,
            });

            nextSample += elapsed < 10 ? 0.25 : 1;
        }
    }

    return null;
}

/** Rates of change of the motion under gravity and drag. */
function createDerivative(
    winds: WindAtHeight[],
    openingHeight: number,
    drag: number,
): Derivative {
    return (state) => {
        // RK stages may overshoot the opening altitude on the final step.
        const wind = getWindAtHeight(
            winds,
            Math.max(openingHeight, state.height),
        );
        if (!wind) {
            throw new Error("Missing jump-drift wind layer");
        }

        const east = state.eastSpeed - wind.east;
        const north = state.northSpeed - wind.north;
        const resistance = drag * Math.hypot(east, north, state.downSpeed);
        return {
            height: -state.downSpeed,
            east: state.eastSpeed,
            north: state.northSpeed,
            eastSpeed: -resistance * east,
            northSpeed: -resistance * north,
            downSpeed: GRAVITY - resistance * state.downSpeed,
        };
    };
}

function advanceMotion(
    state: FreefallMotion,
    slope: FreefallMotion,
    seconds: number,
): FreefallMotion {
    return {
        height: state.height + slope.height * seconds,
        east: state.east + slope.east * seconds,
        north: state.north + slope.north * seconds,
        eastSpeed: state.eastSpeed + slope.eastSpeed * seconds,
        northSpeed: state.northSpeed + slope.northSpeed * seconds,
        downSpeed: state.downSpeed + slope.downSpeed * seconds,
    };
}

/** Fourth-order Runge–Kutta integration over one time step. */
function rungeKuttaStep(
    derivative: Derivative,
    state: FreefallMotion,
    seconds: number,
) {
    const a = derivative(state);
    const b = derivative(advanceMotion(state, a, seconds / 2));
    const c = derivative(advanceMotion(state, b, seconds / 2));
    const d = derivative(advanceMotion(state, c, seconds));
    const mean = (key: keyof FreefallMotion) =>
        (a[key] + 2 * b[key] + 2 * c[key] + d[key]) / 6;

    const slope = {
        height: mean("height"),
        east: mean("east"),
        north: mean("north"),
        eastSpeed: mean("eastSpeed"),
        northSpeed: mean("northSpeed"),
        downSpeed: mean("downSpeed"),
    };

    return advanceMotion(state, slope, seconds);
}

/**
 * Refine the final time instead of interpolating distance by height:
 * height is quadratic in time immediately after a level exit.
 */
function findOpening(
    derivative: Derivative,
    motion: FreefallMotion,
    maximumSeconds: number,
    openingHeight: number,
) {
    let low = 0;
    let high = maximumSeconds;
    let opening = motion;
    for (let i = 0; i < 30; i++) {
        const middle = (low + high) / 2;
        opening = rungeKuttaStep(derivative, motion, middle);
        if (opening.height > openingHeight) {
            low = middle;
        } else {
            high = middle;
        }
    }

    return opening;
}

function hasDescendingWindHeights(winds: WindAtHeight[]) {
    return (
        winds.length > 0 &&
        winds.every(
            (wind, index) =>
                Number.isFinite(wind.height) &&
                wind.height >= 0 &&
                (index === 0 || wind.height < (winds[index - 1]?.height ?? 0)),
        )
    );
}

/**
 * Levels selected anywhere in an altitude range by the nearest-height rule.
 * Keep the complete profile when calculating drift: excluded neighbours still
 * define the boundaries of the selected levels.
 * @param winds Descending altitude order.
 */
export function getWindLevelsInRange(
    winds: WindAtHeight[],
    bottomHeight: number,
    topHeight: number,
): WindAtHeight[] {
    if (!hasDescendingWindHeights(winds)) {
        return [];
    }

    return winds.filter((wind, index) => {
        const { top, bottom } = getLevelRegion(winds, index, wind);
        return top > bottomHeight && bottom <= topHeight;
    });
}

/**
 * Next height where the nearest wind level changes during descent.
 * @param winds Descending altitude order.
 */
export function getNextWindBoundary(winds: WindAtHeight[], height: number) {
    for (let index = 1; index < winds.length; index++) {
        const above = winds[index - 1];
        const below = winds[index];
        if (!above || !below) {
            continue;
        }

        const boundary = (above.height + below.height) / 2;
        if (boundary < height) {
            return boundary;
        }
    }

    return 0;
}

/**
 * Use the closest level by altitude, including outside the available range.
 * Equal distances select the higher level; wind direction never affects selection.
 * @param winds Descending altitude order; speeds in m/s.
 */
export function getWindAtHeight(
    winds: WindAtHeight[],
    height: number,
): WindVector | null {
    if (!Number.isFinite(height) || !hasDescendingWindHeights(winds)) {
        return null;
    }

    // Use the same midpoint boundaries as integration. Subtracting distances
    // separately can round a decimal-height tie toward the lower level.
    const wind = winds.find((candidate, index) => {
        const below = winds[index + 1];
        return !below || height >= (candidate.height + below.height) / 2;
    });
    if (!wind) {
        return null;
    }

    const { speed, direction } = wind;
    const hasSpeed = speed !== null && Number.isFinite(speed) && speed >= 0;
    const hasDirection = direction !== null && Number.isFinite(direction);
    if (!hasSpeed || !hasDirection) {
        return null;
    }

    const radians = toRadians(direction);
    return {
        east: -Math.sin(radians) * speed,
        north: -Math.cos(radians) * speed,
    };
}

/**
 * Solve the wind triangle for the selected ground track and true airspeed.
 * @param settings direction is the ground track, speedKmh is TAS.
 * @returns null if wind is missing or track is infeasible.
 */
export function getJumpRunVelocity(
    winds: WindAtHeight[],
    settings: JumpRunSettings,
): JumpRunVelocity | null {
    const wind = getWindAtHeight(winds, settings.exitHeight);
    const airspeed = settings.speedKmh / 3.6;
    const validAirspeed = Number.isFinite(airspeed) && airspeed > 0;
    if (!wind || !validAirspeed || !Number.isFinite(settings.direction)) {
        return null;
    }

    const radians = toRadians(settings.direction);
    const east = Math.sin(radians);
    const north = Math.cos(radians);
    const alongWind = wind.east * east + wind.north * north;
    const crossWind = wind.east * north - wind.north * east;
    if (Math.abs(crossWind) > airspeed) {
        return null;
    }

    const groundSpeed =
        Math.sqrt(Math.max(0, airspeed ** 2 - crossWind ** 2)) + alongWind;
    if (groundSpeed <= 0) {
        return null;
    }

    const ground = { east: east * groundSpeed, north: north * groundSpeed };
    return {
        ground,
        air: {
            east: ground.east - wind.east,
            north: ground.north - wind.north,
        },
    };
}

/** Project an offset onto a sphere using distance and bearing from the exit. */
export function driftCoordinates(
    start: LatLngLiteral,
    { east, north }: FreefallDriftPoint,
): [number, number] {
    const distance = Math.hypot(east, north) / EARTH_RADIUS_METRES;
    const bearing = Math.atan2(east, north);
    const lat = toRadians(start.lat);
    const lon = toRadians(start.lng);

    const endLat = Math.asin(
        Math.sin(lat) * Math.cos(distance) +
            Math.cos(lat) * Math.sin(distance) * Math.cos(bearing),
    );

    const endLon =
        lon +
        Math.atan2(
            Math.sin(bearing) * Math.sin(distance) * Math.cos(lat),
            Math.cos(distance) - Math.sin(lat) * Math.sin(endLat),
        );

    // Keep the longitude between -180 and 180.
    const longitude = ((toDegrees(endLon) + 540) % 360) - 180;
    return [toDegrees(endLat), longitude];
}

/** @param groundVelocity Ground velocity in m/s. */
export function jumpRunCoordinates(
    start: LatLngLiteral,
    settings: JumpRunSettings,
    index: number,
    groundVelocity: WindVector,
): [number, number] {
    const seconds = settings.separationSeconds * index;
    return driftCoordinates(start, {
        height: 0,
        east: groundVelocity.east * seconds,
        north: groundVelocity.north * seconds,
    });
}
