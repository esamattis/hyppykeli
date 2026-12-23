import { toRadians } from "#app/shared/angles.ts";

export interface GeographicPosition {
    lat: number;
    lng: number;
}

export function coordinateDistance(
    coord1: [number, number] | string,
    coord2: [number, number] | string,
) {
    const R = 6371000; // Earth's radius in meters
    const [latDegrees1, lonDegrees1] = toPair(coord1);
    const [latDegrees2, lonDegrees2] = toPair(coord2);

    const lat1 = toRadians(latDegrees1);
    const lon1 = toRadians(lonDegrees1);
    const lat2 = toRadians(latDegrees2);
    const lon2 = toRadians(lonDegrees2);

    const dLat = lat2 - lat1;
    const dLon = lon2 - lon1;

    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1) *
            Math.cos(lat2) *
            Math.sin(dLon / 2) *
            Math.sin(dLon / 2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; // Distance in meters
}

/** Accept a [latitude, longitude] pair or its "lat,lon" text. */
function toPair(coordinate: [number, number] | string): [number, number] {
    if (typeof coordinate !== "string") {
        return coordinate;
    }

    const [lat = NaN, lng = NaN] = coordinate.split(",").map(Number);
    return [lat, lng];
}

export const isValidPosition = (value: GeographicPosition | null) =>
    !!value &&
    Number.isFinite(value.lat) &&
    Number.isFinite(value.lng) &&
    Math.abs(value.lat) <= 90 &&
    Math.abs(value.lng) <= 180;

/** Parse a complete coordinate pair; blank values must not become zero. */
export function parseCoordinates(
    latitude: string | undefined,
    longitude: string | undefined,
): GeographicPosition | null {
    if (!latitude?.trim() || !longitude?.trim()) {
        return null;
    }

    const position = { lat: Number(latitude), lng: Number(longitude) };
    return isValidPosition(position) ? position : null;
}
