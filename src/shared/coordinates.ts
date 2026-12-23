export interface GeographicPosition {
    lat: number;
    lng: number;
}

function toRadians(degrees: number) {
    return degrees * (Math.PI / 180);
}

export function coordinateDistance(
    coord1: [number, number] | string,
    coord2: [number, number] | string,
) {
    const R = 6371000; // Earth's radius in meters

    if (typeof coord1 === "string") {
        coord1 = coord1.split(",").map(Number) as [number, number];
    }

    if (typeof coord2 === "string") {
        coord2 = coord2.split(",").map(Number) as [number, number];
    }

    const lat1 = toRadians(coord1[0]);
    const lon1 = toRadians(coord1[1]);
    const lat2 = toRadians(coord2[0]);
    const lon2 = toRadians(coord2[1]);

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
    if (!latitude?.trim() || !longitude?.trim()) return null;
    const position = { lat: Number(latitude), lng: Number(longitude) };
    return isValidPosition(position) ? position : null;
}
