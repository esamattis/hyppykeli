import { CANOPY_PATTERN_HEIGHT, getCanopyDrift } from "#app/map/canopy.ts";
import {
    EARTH_RADIUS_METRES,
    driftCoordinates,
    jumpRunCoordinates,
} from "#app/map/freefall.ts";
import { toRadians } from "#app/shared/angles.ts";
import type {
    FreefallDriftPoint,
    WindVector,
    JumpRunJumper,
    JumpRunSettings,
    JumpRunCalculation,
    WindAtHeight,
} from "#app/map/types.ts";
import type { LatLngLiteral } from "leaflet";

interface AutomaticOpeningCheck {
    index: number;
    opening: FreefallDriftPoint;
    directions: WindVector[];
}

interface OpeningWindConstraint {
    direction: WindVector;
    minimum: number;
}

// Planning assumptions, also stated in the map help. This is wind drift only,
// not a canopy glide/reachability model.
const UPWIND_BUFFER_METRES = 50;

// Numerical tolerances are separate from the planning assumptions above.
const PROJECTION_MARGIN_METRES = 1;
const ZERO_DRIFT_TOLERANCE_METRES = 1e-6;
const CONSTRAINT_TOLERANCE_METRES = 1e-7;
// Unit-vector distance and determinant magnitude, respectively (dimensionless).
const DIRECTION_MATCH_TOLERANCE = 1e-10;
const PARALLEL_DIRECTION_TOLERANCE = 1e-10;

const dot = (a: WindVector, b: WindVector) =>
    a.east * b.east + a.north * b.north;

/**
 * Closest feasible translation to the preferred wind-drift offset. In two
 * dimensions it is either the preference itself, a projection onto one edge,
 * or the intersection of two edges. Opposing constraints can be infeasible.
 */
function closestTranslation(
    preferred: WindVector,
    constraints: OpeningWindConstraint[],
): WindVector | null {
    let best: WindVector | null = null;
    let distance = Infinity;

    const consider = (candidate: WindVector) => {
        const isFinitePoint =
            Number.isFinite(candidate.east) && Number.isFinite(candidate.north);

        const isViolating = constraints.some(
            ({ direction, minimum }) =>
                dot(candidate, direction) <
                minimum - CONSTRAINT_TOLERANCE_METRES,
        );
        if (!isFinitePoint || isViolating) {
            return;
        }

        const next = Math.hypot(
            candidate.east - preferred.east,
            candidate.north - preferred.north,
        );
        if (next < distance) {
            best = candidate;
            distance = next;
        }
    };

    consider(preferred);
    if (best) {
        return best;
    }

    for (const [index, a] of constraints.entries()) {
        const shift = a.minimum - dot(preferred, a.direction);

        consider({
            east: preferred.east + shift * a.direction.east,
            north: preferred.north + shift * a.direction.north,
        });

        for (const b of constraints.slice(index + 1)) {
            const determinant =
                a.direction.east * b.direction.north -
                a.direction.north * b.direction.east;
            if (Math.abs(determinant) < PARALLEL_DIRECTION_TOLERANCE) {
                continue;
            }

            consider({
                east:
                    (a.minimum * b.direction.north -
                        b.minimum * a.direction.north) /
                    determinant,
                north:
                    (a.direction.east * b.minimum -
                        b.direction.east * a.minimum) /
                    determinant,
            });
        }
    }

    return best;
}

/**
 * Place every predicted opening upwind of the landing point relative to its
 * time-integrated canopy drift. Prefer the offset compensating that drift,
 * then enforce the individual opening constraints.
 * Wind heights are above the dropzone; they must include ground (0 m).
 * @param winds Descending altitude order, including ground.
 */
export function startForAutomaticRun(
    target: LatLngLiteral,
    settings: JumpRunSettings,
    group: JumpRunJumper[],
    calculation: JumpRunCalculation,
    winds: WindAtHeight[],
): LatLngLiteral | null {
    const { velocity } = calculation;
    if (!velocity || !group.length || winds.at(-1)?.height !== 0) {
        return null;
    }

    const plan = collectOpenings(
        settings,
        group,
        calculation,
        velocity.ground,
        winds,
    );
    if (!plan) {
        return null;
    }

    const translation = closestTranslation(plan.preferred, plan.constraints);
    if (!translation) {
        return null;
    }

    const [lat, lng] = driftCoordinates(target, { height: 0, ...translation });
    const start = { lat, lng };
    // Check the same spherical positions that the map will render. Large offsets
    // or near-opposing winds must not escape the constraints through projection.
    const staysUpwind = plan.checks.every((check) =>
        isOpeningUpwind(target, start, settings, velocity.ground, check),
    );

    return staysUpwind ? start : null;
}

/**
 * Each jumper's opening relative to the first exit, the resulting constraints
 * on translating the run, and the preferred translation.
 */
function collectOpenings(
    settings: JumpRunSettings,
    group: JumpRunJumper[],
    calculation: JumpRunCalculation,
    groundVelocity: WindVector,
    winds: WindAtHeight[],
) {
    const constraints: OpeningWindConstraint[] = [];
    const preferred = { east: 0, north: 0 };
    const checks: AutomaticOpeningCheck[] = [];
    for (const [index, jumper] of group.entries()) {
        const opening = calculation.drift(jumper)?.at(-1);
        if (!opening) {
            return null;
        }

        const seconds = settings.separationSeconds * index;
        const offset = {
            east: opening.east + groundVelocity.east * seconds,
            north: opening.north + groundVelocity.north * seconds,
        };

        const drift = getCanopyDrift(
            winds,
            jumper.openingHeight,
            settings.canopyDescentRateMps,
            CANOPY_PATTERN_HEIGHT,
        )?.at(-1);
        if (!drift) {
            return null;
        }

        const directions: WindVector[] = [];
        const distance = Math.hypot(drift.east, drift.north);
        if (distance > ZERO_DRIFT_TOLERANCE_METRES) {
            const direction = {
                east: -drift.east / distance,
                north: -drift.north / distance,
            };

            directions.push(direction);

            // The margin absorbs local-plane/spherical projection error;
            // the final geographic openings are checked as well.
            const minimum =
                UPWIND_BUFFER_METRES +
                PROJECTION_MARGIN_METRES -
                dot(offset, direction);

            addConstraint(constraints, { direction, minimum });
        }

        preferred.east -= (offset.east + drift.east) / group.length;
        preferred.north -= (offset.north + drift.north) / group.length;
        checks.push({ index, opening, directions });
    }

    return { constraints, preferred, checks };
}

/** Keep only the strictest constraint in each direction. */
function addConstraint(
    constraints: OpeningWindConstraint[],
    { direction, minimum }: OpeningWindConstraint,
) {
    const existing = constraints.find(
        (item) =>
            Math.hypot(
                item.direction.east - direction.east,
                item.direction.north - direction.north,
            ) < DIRECTION_MATCH_TOLERANCE,
    );
    if (existing) {
        existing.minimum = Math.max(existing.minimum, minimum);
    } else {
        constraints.push({ direction, minimum });
    }
}

function isOpeningUpwind(
    target: LatLngLiteral,
    start: LatLngLiteral,
    settings: JumpRunSettings,
    groundVelocity: WindVector,
    { index, opening, directions }: AutomaticOpeningCheck,
) {
    const [exitLat, exitLng] = jumpRunCoordinates(
        start,
        settings,
        index,
        groundVelocity,
    );

    const [lat, lng] = driftCoordinates(
        { lat: exitLat, lng: exitLng },
        opening,
    );

    const offset = geographicOffset(target, { lat, lng });
    return !directions.some(
        (direction) => dot(offset, direction) < UPWIND_BUFFER_METRES,
    );
}

/** Great-circle distance from one position to another, split east and north. */
function geographicOffset(
    origin: LatLngLiteral,
    destination: LatLngLiteral,
): WindVector {
    const from = toRadians(origin.lat);
    const to = toRadians(destination.lat);
    const delta = toRadians(destination.lng - origin.lng);
    const east = Math.sin(delta) * Math.cos(to);

    const north =
        Math.cos(from) * Math.sin(to) -
        Math.sin(from) * Math.cos(to) * Math.cos(delta);

    const length = Math.hypot(east, north);
    if (!length) {
        return { east: 0, north: 0 };
    }

    const angle = Math.atan2(
        length,
        Math.sin(from) * Math.sin(to) +
            Math.cos(from) * Math.cos(to) * Math.cos(delta),
    );

    const distance = EARTH_RADIUS_METRES * angle;
    return {
        east: (east / length) * distance,
        north: (north / length) * distance,
    };
}
