import { z } from "zod/mini";
import { LANGUAGE } from "#app/i18n/language.ts";
import { coordinateDistance } from "#app/shared/coordinates.ts";
import { fetchCached } from "#app/shared/fetchCached.ts";
import { parseElements } from "#app/shared/values.ts";
import { CACHE_POLICIES } from "#app/weather/providers/cachePolicies.ts";

export interface LandingCoordinateSelection {
    lat: string;
    lon: string;
}

/** A field that is ignored when missing or of another type. */
const optionalText = z.catch(z.optional(z.string()), undefined);

const reverseResultSchema = z.object({
    address: z.catch(
        z.optional(
            z.object({
                hamlet: optionalText,
                suburb: optionalText,
                village: optionalText,
                town: optionalText,
                city: optionalText,
                municipality: optionalText,
                road: optionalText,
            }),
        ),
        undefined,
    ),
    name: optionalText,
    display_name: optionalText,
});

type NominatimReverseResult = z.infer<typeof reverseResultSchema>;

// Only the first value is used.
const elevationResultSchema = z.object({
    elevation: z.tuple([z.number()], z.unknown()),
});

interface NearbyStation {
    id: string;
    name: string;
    /** Distance from the selected dropzone in metres. */
    distance: number;
}

export interface NearbyStations {
    fmi: NearbyStation | null;
    fintraffic: NearbyStation | null;
}

// Number() of a non-numeric string is NaN, which fails the range check.
const placeSchema = z.object({
    display_name: z.string(),
    lat: z
        .string()
        .check(
            z.refine(
                (value) => value.trim() !== "" && Math.abs(Number(value)) <= 90,
            ),
        ),
    lon: z
        .string()
        .check(
            z.refine(
                (value) =>
                    value.trim() !== "" && Math.abs(Number(value)) <= 180,
            ),
        ),
});

export type PlaceSearchResult = z.infer<typeof placeSchema>;

const roadStationSchema = z.object({
    id: z.number(),
    geometry: z.object({
        // Longitude and latitude, usually followed by the altitude.
        coordinates: z.tuple([z.number(), z.number()], z.unknown()),
    }),
    properties: z.object({
        name: z.string(),
    }),
});

type RoadStation = z.infer<typeof roadStationSchema>;

// Stations are checked one by one so that a bad one does not reject the list.
const roadStationsSchema = z.looseObject({
    features: z.array(z.unknown()),
});

function isStationCollection(text: string) {
    const doc = new DOMParser().parseFromString(text, "application/xml");

    return (
        !doc.querySelector("parsererror") &&
        doc.getElementsByTagNameNS("*", "FeatureCollection").length > 0
    );
}

const stationCollectionSchema = z.string().check(z.refine(isStationCollection));

// Search and reverse lookups share Nominatim's one-request-per-second limit.
let nextNominatimRequestAt = 0;

async function fetchNominatim(url: URL, signal: AbortSignal) {
    const now = Date.now();
    const delay = Math.max(0, nextNominatimRequestAt - now);
    nextNominatimRequestAt = now + delay + 1000;
    if (delay) {
        await new Promise((resolve) => setTimeout(resolve, delay));
    }

    signal.throwIfAborted();
    return fetch(url, { signal });
}

/** Resolve to an empty string when the form cannot use the elevation. */
export async function fetchElevation(
    { lat, lon }: LandingCoordinateSelection,
    signal: AbortSignal,
): Promise<string> {
    const url = new URL("https://api.open-meteo.com/v1/elevation");

    url.search = new URLSearchParams({
        latitude: lat,
        longitude: lon,
    }).toString();

    const response = await fetch(url, { signal });
    if (!response.ok) {
        throw new Error(`Elevation request failed: HTTP ${response.status}`);
    }

    const { elevation } = elevationResultSchema.parse(await response.json());
    const [metres] = elevation;
    const isAllowed = metres >= 0 && metres <= 4200;

    return isAllowed ? String(metres) : "";
}

function findAddressName(address: NominatimReverseResult["address"]) {
    return (
        address?.hamlet ||
        address?.suburb ||
        address?.village ||
        address?.town ||
        address?.city ||
        address?.municipality ||
        address?.road
    );
}

function pickLocationName(location: NominatimReverseResult) {
    return (
        location.name?.trim() ||
        findAddressName(location.address) ||
        location.display_name?.split(",")[0]?.trim() ||
        ""
    );
}

/** Resolve to an empty string when the location has no name. */
export async function fetchLocationName(
    { lat, lon }: LandingCoordinateSelection,
    signal: AbortSignal,
): Promise<string> {
    const url = new URL("https://nominatim.openstreetmap.org/reverse");

    url.search = new URLSearchParams({
        lat,
        lon,
        format: "jsonv2",
        "accept-language": "fi",
    }).toString();

    const response = await fetchNominatim(url, signal);
    if (!response.ok) {
        throw new Error(
            `Location name request failed: HTTP ${response.status}`,
        );
    }

    return pickLocationName(reverseResultSchema.parse(await response.json()));
}

/** Read one station of the FMI XML; incomplete stations are skipped. */
function parseFmiStation(facility: Element) {
    const id = facility
        .querySelector(
            'identifier[codeSpace="http://xml.fmi.fi/namespace/stationcode/fmisid"]',
        )
        ?.textContent?.trim();

    const name = facility
        .querySelector(
            'name[codeSpace="http://xml.fmi.fi/namespace/locationcode/name"]',
        )
        ?.textContent?.trim();

    const values =
        facility
            .getElementsByTagNameNS("*", "pos")[0]
            ?.textContent?.trim()
            .split(/\s+/)
            .map(Number) ?? [];

    const [latitude, longitude] = values;
    const isPosition = values.length === 2 && values.every(Number.isFinite);
    if (
        !id ||
        !name ||
        !isPosition ||
        latitude === undefined ||
        longitude === undefined
    ) {
        return null;
    }

    const position: [number, number] = [latitude, longitude];
    return { id, name, position };
}

function findClosestFacility(
    doc: Document,
    coordinates: [number, number],
): NearbyStation | null {
    let closest: NearbyStation | null = null;
    for (const facility of doc.getElementsByTagNameNS(
        "*",
        "EnvironmentalMonitoringFacility",
    )) {
        const station = parseFmiStation(facility);
        if (!station) {
            continue;
        }

        const distance = coordinateDistance(coordinates, station.position);
        if (!closest || distance < closest.distance) {
            closest = { id: station.id, name: station.name, distance };
        }
    }

    return closest;
}

async function findClosestFmiStation(
    coordinates: [number, number],
): Promise<NearbyStation | null> {
    const result = await fetchCached(
        "https://opendata.fmi.fi/wfs/fin?service=WFS&version=2.0.0&request=GetFeature&storedquery_id=fmi::ef::stations&networkid=121",
        {
            format: "text",
            cache: {
                ...CACHE_POLICIES.stationMetadata,
                schema: stationCollectionSchema,
            },
        },
    );
    if (!result) {
        return null;
    }

    const doc = new DOMParser().parseFromString(result.data, "application/xml");
    return findClosestFacility(doc, coordinates);
}

function roadStationDistance(
    coordinates: [number, number],
    station: RoadStation,
) {
    const [longitude, latitude] = station.geometry.coordinates;
    return coordinateDistance(coordinates, [latitude, longitude]);
}

async function findClosestRoadStation(coordinates: [number, number]) {
    const result = await fetchCached(
        "https://tie.digitraffic.fi/api/weather/v1/stations",
        {
            format: "json",
            cache: {
                ...CACHE_POLICIES.stationMetadata,
                schema: roadStationsSchema,
            },
            headers: {
                "Digitraffic-User": "hyppykeli.fi",
            },
        },
    );

    if (!result) {
        return undefined;
    }

    const stations = parseElements(
        result.data.features,
        roadStationSchema,
        "road stations",
    );

    const closest = stations.reduce((prev, curr) => {
        if (!prev) {
            return curr;
        }

        const prevDistance = roadStationDistance(coordinates, prev);
        const currDistance = roadStationDistance(coordinates, curr);

        return prevDistance < currDistance ? prev : curr;
    }, stations[0]);

    return closest;
}

/** One source can fail without hiding the station of the other. */
function stationOrNull<T>(result: PromiseSettledResult<T>, source: string) {
    if (result.status === "rejected") {
        console.warn(`Finding the closest ${source} failed`, result.reason);
        return null;
    }

    return result.value;
}

export async function findNearbyStations(
    coordinates: [number, number],
): Promise<NearbyStations> {
    // Station lists are shared and cached: finish their requests even if the
    // form moves to another location while they are loading.
    const [fmiResult, roadResult] = await Promise.allSettled([
        findClosestFmiStation(coordinates),
        findClosestRoadStation(coordinates),
    ]);

    const fmi = stationOrNull(fmiResult, "FMI station");
    const road = stationOrNull(roadResult, "road station");

    const distance = road ? roadStationDistance(coordinates, road) : Infinity;

    return {
        fmi: fmi && fmi.distance < 100000 ? fmi : null,
        fintraffic:
            road && distance < 100000
                ? {
                      id: String(road.id),
                      name: road.properties.name.replaceAll("_", " "),
                      distance,
                  }
                : null,
    };
}

export async function searchPlaces(
    query: string,
    signal: AbortSignal,
): Promise<PlaceSearchResult[]> {
    const url = new URL("https://nominatim.openstreetmap.org/search");

    url.search = new URLSearchParams({
        q: query,
        format: "jsonv2",
        limit: "5",
        "accept-language": LANGUAGE.value,
    }).toString();

    const response = await fetchNominatim(url, signal);
    if (!response.ok) {
        throw new Error("Place search failed");
    }

    const results: unknown = await response.json();
    if (!Array.isArray(results)) {
        throw new Error("Invalid place search response");
    }

    return parseElements(results, placeSchema, "place search results");
}
