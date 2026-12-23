import type { WindVector } from "#app/map/types.ts";

/** A circle in metres east and north of a shared origin. */
export interface Circle extends WindVector {
    radius: number;
}

const TOLERANCE_METRES = 1e-7;
/** Halvings of the search range: kilometres down to below a millimetre. */
const SEARCH_STEPS = 30;

/**
 * The position closest to the given one that is inside every circle. When the
 * circles have no common area, enlarge them all equally until they do.
 */
export function closestWithinCircles(
    position: WindVector,
    circles: Circle[],
): WindVector {
    const within = closestInCommonArea(position, circles, 0);
    if (within) {
        return within;
    }

    // Enlarging by this much would reach the position itself.
    let high = Math.max(
        ...circles.map((circle) => distance(position, circle) - circle.radius),
    );
    let low = 0;
    let best = position;
    for (let step = 0; step < SEARCH_STEPS; step++) {
        const middle = (low + high) / 2;
        const candidate = closestInCommonArea(position, circles, middle);
        if (candidate) {
            best = candidate;
            high = middle;
        } else {
            low = middle;
        }
    }

    return best;
}

/**
 * The closest position is the given one, its projection onto one circle, or an
 * intersection of two circles.
 */
function closestInCommonArea(
    position: WindVector,
    circles: Circle[],
    enlargement: number,
): WindVector | null {
    const enlarged = circles.map((circle) => ({
        ...circle,
        radius: circle.radius + enlargement,
    }));

    const isInside = (candidate: WindVector) =>
        enlarged.every(
            (circle) =>
                distance(candidate, circle) <= circle.radius + TOLERANCE_METRES,
        );
    if (isInside(position)) {
        return position;
    }

    const candidates = enlarged.flatMap((circle, index) => [
        ...projections(position, circle),
        ...enlarged
            .slice(index + 1)
            .flatMap((other) => intersections(circle, other)),
    ]);

    let closest: WindVector | null = null;
    for (const candidate of candidates.filter(isInside)) {
        const isCloser =
            !closest ||
            distance(position, candidate) < distance(position, closest);
        if (isCloser) {
            closest = candidate;
        }
    }

    return closest;
}

function distance(a: WindVector, b: WindVector) {
    return Math.hypot(a.east - b.east, a.north - b.north);
}

/** The closest point of the circle's edge, unless every point is as close. */
function projections(position: WindVector, circle: Circle): WindVector[] {
    const length = distance(position, circle);
    if (!length) {
        return [];
    }

    const scale = circle.radius / length;
    return [
        {
            east: circle.east + (position.east - circle.east) * scale,
            north: circle.north + (position.north - circle.north) * scale,
        },
    ];
}

function intersections(a: Circle, b: Circle): WindVector[] {
    const length = distance(a, b);
    const isApart = length > a.radius + b.radius;
    const isNested = length < Math.abs(a.radius - b.radius);
    if (!length || isApart || isNested) {
        return [];
    }

    // The intersections are on both sides of the line between the centres.
    const along = (length ** 2 + a.radius ** 2 - b.radius ** 2) / (2 * length);
    const aside = Math.sqrt(Math.max(0, a.radius ** 2 - along ** 2));
    const east = (b.east - a.east) / length;
    const north = (b.north - a.north) / length;

    return [aside, -aside].map((side) => ({
        east: a.east + along * east - side * north,
        north: a.north + along * north + side * east,
    }));
}
