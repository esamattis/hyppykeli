import { getCanopyReach } from "#app/map/canopy.ts";
import {
    EARTH_RADIUS_METRES,
    driftCoordinates,
    jumpRunCoordinates,
} from "#app/map/freefall.ts";
import { closestWithinCircles } from "#app/map/circles.ts";
import { toRadians } from "#app/shared/angles.ts";
import type { Circle } from "#app/map/circles.ts";
import type {
    CanopyReachArea,
    FreefallDriftPoint,
    WindVector,
    JumpRunJumper,
    JumpRunSettings,
    JumpRunCalculation,
    WindAtHeight,
} from "#app/map/types.ts";
import type { LatLngLiteral } from "leaflet";

interface PlannedOpening {
    index: number;
    /** From the jumper's own exit. */
    freefall: FreefallDriftPoint;
    /** From the first exit of the run. */
    offset: WindVector;
    /** Opening positions that can reach the target, relative to the target. */
    reach: CanopyReachArea;
    upwind: UpwindRule | null;
}

/** An opening must be at least `minimum` metres from the target in `direction`. */
interface UpwindRule {
    direction: WindVector;
    minimum: number;
}

/** Keeps the whole run at least `minimum` metres away in `direction`. */
type RunConstraint = UpwindRule;

// Planning assumptions.
const UPWIND_BUFFER_METRES = 50;

/**
 * Openings must be upwind once the wind is this strong compared with the
 * canopy's airspeed: 5 m/s for the default canopy. In a lighter wind a canopy
 * can fly back upwind, so the rule eases off gradually. Otherwise a barely
 * noticeable wind would move the run by half its length, and turn it around
 * the target whenever the wind turns.
 */
const FULL_UPWIND_RULE_WIND_RATIO = 1 / 3;

// Numerical tolerances are separate from the planning assumptions above.
// Bearings turn along kilometres of drift, by several metres in the north.
const PROJECTION_MARGIN_METRES = 5;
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
    constraints: RunConstraint[],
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
 * Place the run so that the wind alone would carry the canopies to the target,
 * on average. Then move it, if needed, to have every opening upwind of the
 * target relative to its time-integrated canopy drift.
 *
 * Canopy reach comes first: an opening outside it cannot get to the target at
 * all, so a run too long for both rules gives up some of the upwind distance.
 * A run too long even for the reach has its openings as little outside as
 * possible.
 *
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

    const openings = planOpenings(
        settings,
        group,
        calculation,
        velocity.ground,
        winds,
    );
    if (!openings) {
        return null;
    }

    const circles = reachCircles(openings, group);
    // Start within reach: the upwind rule fades out towards the edge of the
    // reach, so it would otherwise still move openings outside it in calm wind.
    const upwindTranslation = closestTranslation(
        closestWithinCircles(preferredTranslation(openings), circles),
        upwindConstraints(openings),
    );
    if (!upwindTranslation) {
        return null;
    }

    const translation = closestWithinCircles(upwindTranslation, circles);

    const [lat, lng] = driftCoordinates(target, { height: 0, ...translation });
    const start = { lat, lng };
    // Check the same spherical positions that the map will render. Large offsets
    // or near-opposing winds must not escape the constraints through projection.
    const staysUpwind = openings.every((opening) =>
        isOpeningUpwind(
            target,
            start,
            translation,
            settings,
            velocity.ground,
            opening,
        ),
    );

    return staysUpwind ? start : null;
}

/** Each jumper's opening, and where it has to be; null if any is unknown. */
function planOpenings(
    settings: JumpRunSettings,
    group: JumpRunJumper[],
    calculation: JumpRunCalculation,
    groundVelocity: WindVector,
    winds: WindAtHeight[],
): PlannedOpening[] | null {
    const openings: PlannedOpening[] = [];
    for (const [index, jumper] of group.entries()) {
        const freefall = calculation.drift(jumper)?.at(-1);
        const reach = getCanopyReach(
            winds,
            jumper.openingHeight,
            settings.canopyGlideRatio,
            settings.canopyDescentRateMps,
        );
        if (!freefall || !reach) {
            return null;
        }

        const seconds = settings.separationSeconds * index;
        openings.push({
            index,
            freefall,
            offset: {
                east: freefall.east + groundVelocity.east * seconds,
                north: freefall.north + groundVelocity.north * seconds,
            },
            reach,
            upwind: getUpwindRule(reach),
        });
    }

    return openings;
}

/** The reach is centred upwind of the target by the canopy's wind drift. */
function getUpwindRule(reach: CanopyReachArea): UpwindRule | null {
    const drift = Math.hypot(reach.east, reach.north);
    if (drift <= ZERO_DRIFT_TOLERANCE_METRES) {
        return null;
    }

    // Drift and glide take the same time, so this also compares the speeds.
    const windRatio = drift / reach.radius;
    const strength = Math.min(1, windRatio / FULL_UPWIND_RULE_WIND_RATIO);

    return {
        direction: { east: reach.east / drift, north: reach.north / drift },
        // At no strength, any opening within the reach is far enough upwind.
        minimum:
            strength * UPWIND_BUFFER_METRES - (1 - strength) * reach.radius,
    };
}

/** Compensate the average wind drift of the canopies. */
function preferredTranslation(openings: PlannedOpening[]): WindVector {
    const translation = { east: 0, north: 0 };
    for (const { offset, reach } of openings) {
        translation.east += (reach.east - offset.east) / openings.length;
        translation.north += (reach.north - offset.north) / openings.length;
    }

    return translation;
}

/** The upwind rules of the openings as constraints on the whole run. */
function upwindConstraints(openings: PlannedOpening[]): RunConstraint[] {
    const constraints: RunConstraint[] = [];
    for (const { offset, upwind } of openings) {
        if (!upwind) {
            continue;
        }

        const { direction } = upwind;
        // The margin absorbs local-plane/spherical projection error;
        // the final geographic openings are checked as well.
        const minimum =
            upwind.minimum + PROJECTION_MARGIN_METRES - dot(offset, direction);

        addConstraint(constraints, { direction, minimum });
    }

    return constraints;
}

/** Keep only the strictest constraint in each direction. */
function addConstraint(
    constraints: RunConstraint[],
    { direction, minimum }: RunConstraint,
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

/**
 * Translations of the run that keep the openings within canopy reach. Similar
 * jumpers open along a straight line, so only the first and the last of them
 * can be the furthest from the centre of their reach.
 */
function reachCircles(
    openings: PlannedOpening[],
    group: JumpRunJumper[],
): Circle[] {
    const profileEnds = new Map<
        string,
        { first: PlannedOpening; last: PlannedOpening }
    >();
    for (const opening of openings) {
        const jumper = group[opening.index];
        const profile = `${jumper?.speedKmh}/${jumper?.openingHeight}`;
        const first = profileEnds.get(profile)?.first ?? opening;
        profileEnds.set(profile, { first, last: opening });
    }

    return [...profileEnds.values()]
        .flatMap(({ first, last }) => [first, last])
        .map(({ offset, reach }) => ({
            east: reach.east - offset.east,
            north: reach.north - offset.north,
            radius: Math.max(0, reach.radius - PROJECTION_MARGIN_METRES),
        }));
}

function isOpeningUpwind(
    target: LatLngLiteral,
    start: LatLngLiteral,
    translation: WindVector,
    settings: JumpRunSettings,
    groundVelocity: WindVector,
    { index, freefall, offset, upwind }: PlannedOpening,
) {
    if (!upwind) {
        return true;
    }

    const { direction, minimum } = upwind;
    const planned = dot(translation, direction) + dot(offset, direction);
    // Canopy reach may have moved the opening closer than the rule asks for.
    const isRuleApplied =
        planned >=
        minimum + PROJECTION_MARGIN_METRES - CONSTRAINT_TOLERANCE_METRES;
    if (!isRuleApplied) {
        return true;
    }

    const [exitLat, exitLng] = jumpRunCoordinates(
        start,
        settings,
        index,
        groundVelocity,
    );

    const [lat, lng] = driftCoordinates(
        { lat: exitLat, lng: exitLng },
        freefall,
    );

    const actual = dot(geographicOffset(target, { lat, lng }), direction);
    // The curvature along a run of several kilometres may use up some of the
    // buffer; that alone is no reason to leave the run out.
    return actual >= minimum - UPWIND_BUFFER_METRES;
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
