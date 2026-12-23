import { LANGUAGE } from "#app/i18n/language.ts";
import { coordinateDistance } from "#app/shared/coordinates.ts";
import { fetchCached } from "#app/shared/fetchCached.ts";
import { CACHE_POLICIES } from "#app/weather/providers/cachePolicies.ts";
import type { CachedFetchResult } from "#app/shared/fetchCached.ts";

interface RoadStations {
    type: string;
    dataUpdatedTime: string;
    features: {
        type: string;
        id: number;
        geometry: {
            type: string;
            coordinates: [number, number, number];
        };
        properties: {
            id: number;
            name: string;
            collectionStatus: string;
            state: string | null;
            dataUpdatedTime: string;
        };
    }[];
}

export interface LandingCoordinateSelection {
    lat: string;
    lon: string;
}

interface NominatimReverseResult {
    address?: {
        hamlet?: string;
        suburb?: string;
        village?: string;
        town?: string;
        city?: string;
        municipality?: string;
        road?: string;
    };
    name?: string;
    display_name?: string;
}

interface OpenMeteoElevationResult {
    elevation?: number[];
}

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

export interface PlaceSearchResult extends LandingCoordinateSelection {
    display_name: string;
}

// Search and reverse lookups share Nominatim's one-request-per-second limit.
let nextNominatimRequestAt = 0;

async function fetchNominatim(url: URL, signal: AbortSignal) {
    const now = Date.now();
    const delay = Math.max(0, nextNominatimRequestAt - now);
    nextNominatimRequestAt = now + delay + 1000;
    if (delay) await new Promise((resolve) => setTimeout(resolve, delay));
    signal.throwIfAborted();
    return fetch(url, { signal });
}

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
    if (!response.ok) return "";
    const data: OpenMeteoElevationResult = await response.json();
    const elevation = data.elevation?.[0];
    return typeof elevation === "number" &&
        Number.isFinite(elevation) &&
        elevation >= 0 &&
        elevation <= 4200
        ? String(elevation)
        : "";
}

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
    if (!response.ok) return "";
    const location: NominatimReverseResult = await response.json();
    const address = location.address;
    return (
        location.name?.trim() ||
        address?.hamlet ||
        address?.suburb ||
        address?.village ||
        address?.town ||
        address?.city ||
        address?.municipality ||
        address?.road ||
        location.display_name?.split(",")[0]?.trim() ||
        ""
    );
}

async function findClosestFmiStation(
    coordinates: [number, number],
): Promise<NearbyStation | null> {
    const result = await fetchCached(
        "https://opendata.fmi.fi/wfs/fin?service=WFS&version=2.0.0&request=GetFeature&storedquery_id=fmi::ef::stations&networkid=121",
        {
            format: "text",
            cache: CACHE_POLICIES.stationMetadata,
            validate: (text) => {
                const doc = new DOMParser().parseFromString(
                    text,
                    "application/xml",
                );
                return (
                    !doc.querySelector("parsererror") &&
                    doc.getElementsByTagNameNS("*", "FeatureCollection")
                        .length > 0
                );
            },
        },
    );
    if (!result) return null;
    const doc = new DOMParser().parseFromString(result.data, "application/xml");
    let closest: NearbyStation | null = null;
    for (const facility of doc.getElementsByTagNameNS(
        "*",
        "EnvironmentalMonitoringFacility",
    )) {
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
        const pos = facility
            .getElementsByTagNameNS("*", "pos")[0]
            ?.textContent?.trim()
            .split(/\s+/)
            .map(Number);
        if (!id || !name || pos?.length !== 2 || !pos.every(Number.isFinite))
            continue;
        const distance = coordinateDistance(
            coordinates,
            pos as [number, number],
        );
        if (!closest || distance < closest.distance)
            closest = { id, name, distance };
    }
    return closest;
}

async function findClosestRoadStation(coordinates: [number, number]) {
    const result: CachedFetchResult<RoadStations> | undefined =
        await fetchCached(
            "https://tie.digitraffic.fi/api/weather/v1/stations",
            {
                format: "json",
                validate: (data) => Array.isArray(data?.features),
                cache: CACHE_POLICIES.stationMetadata,
                headers: {
                    "Digitraffic-User": "hyppykeli.fi",
                },
            },
        );

    const stations = result?.data;
    const closest = stations?.features.reduce((prev, curr) => {
        if (!prev) {
            return curr;
        }

        const prevDistance = coordinateDistance(coordinates, [
            prev.geometry.coordinates[1],
            prev.geometry.coordinates[0],
        ]);

        const currDistance = coordinateDistance(coordinates, [
            curr.geometry.coordinates[1],
            curr.geometry.coordinates[0],
        ]);

        return prevDistance < currDistance ? prev : curr;
    }, stations.features[0]);

    return closest;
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
    const fmi = fmiResult.status === "fulfilled" ? fmiResult.value : null;
    const road = roadResult.status === "fulfilled" ? roadResult.value : null;
    const distance = road
        ? coordinateDistance(coordinates, [
              road.geometry.coordinates[1],
              road.geometry.coordinates[0],
          ])
        : Infinity;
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
    if (!response.ok) throw new Error("Place search failed");
    const results: PlaceSearchResult[] = await response.json();
    if (!Array.isArray(results))
        throw new Error("Invalid place search response");
    return results.filter(
        (result) =>
            typeof result?.display_name === "string" &&
            typeof result.lat === "string" &&
            result.lat.trim() !== "" &&
            typeof result.lon === "string" &&
            result.lon.trim() !== "" &&
            Number.isFinite(Number(result.lat)) &&
            Math.abs(Number(result.lat)) <= 90 &&
            Number.isFinite(Number(result.lon)) &&
            Math.abs(Number(result.lon)) <= 180,
    );
}
