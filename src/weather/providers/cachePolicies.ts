import type { OpenMeteoWeatherData } from "#app/weather/types.ts";
import type { ResponseCachePolicy } from "#app/shared/fetchCached.ts";
import type {
    RoadStationObservations,
    RoadStationHistory,
} from "#app/weather/providers/digitraffic.ts";

const MINUTE = 60_000;

// Freshness limits for every API response live here. Either age limit can
// trigger a refresh; failed attempts use the shared automatic retry schedule.
export const CACHE_POLICIES = {
    groundObservations: {
        measurementMaxAgeMs: MINUTE,
        maxFetchAgeMs: MINUTE,
        minFetchIntervalMs: MINUTE,
    },
    metar: {
        maxFetchAgeMs: MINUTE,
        minFetchIntervalMs: MINUTE,
    },
    fmiForecast: {
        maxFetchAgeMs: 10 * MINUTE,
        minFetchIntervalMs: MINUTE,
    },
    openMeteoForecast: {
        maxFetchAgeMs: 30 * MINUTE,
        minFetchIntervalMs: MINUTE,
    },
    stationMetadata: {
        maxFetchAgeMs: 24 * 60 * MINUTE,
        minFetchIntervalMs: MINUTE,
    },
};

function observationRange(startTime: Date) {
    return Math.floor((Date.now() - startTime.getTime()) / 3_600_000);
}

/**
 * Moving request timestamps are excluded from keys; location and range
 * still distinguish responses. Forecast timestamps are prediction validity
 * times, so forecasts expire by fetch age rather than measurement age.
 */
export function fmiForecastCache(
    coordinates: string,
    range: number,
    startTime: Date,
): ResponseCachePolicy<string> {
    return {
        ...CACHE_POLICIES.fmiForecast,
        key: `fmi:forecast:${coordinates}:${range}:${startTime.toDateString()}`,
    };
}

export function fmiObservationCache(
    station: string,
    startTime: Date,
): ResponseCachePolicy<string> {
    return {
        ...CACHE_POLICIES.groundObservations,
        key: `fmi:observations:${station}:${observationRange(startTime)}`,
        measurementTime(text) {
            const doc = new DOMParser().parseFromString(
                text,
                "application/xml",
            );
            return Math.max(
                ...Array.from(doc.getElementsByTagNameNS("*", "time"), (node) =>
                    Date.parse(node.textContent ?? ""),
                ),
            );
        },
    };
}

export const ROAD_OBSERVATION_CACHE: ResponseCachePolicy<RoadStationObservations> =
    {
        ...CACHE_POLICIES.groundObservations,
        measurementTime: (data) =>
            Math.max(
                ...data.sensorValues.map((value) =>
                    Date.parse(value.measuredTime),
                ),
            ),
    };

export function roadHistoryCache(
    station: string,
    startTime: Date,
): ResponseCachePolicy<RoadStationHistory> {
    return {
        ...CACHE_POLICIES.groundObservations,
        key: `digitraffic:history:${station}:${observationRange(startTime)}`,
        measurementTime: (data) =>
            Math.max(
                ...data.values.map((value) => Date.parse(value.measuredTime)),
            ),
    };
}

export function openMeteoCache(
    latitude: number,
    longitude: number,
): ResponseCachePolicy<OpenMeteoWeatherData> {
    return {
        ...CACHE_POLICIES.openMeteoForecast,
        key: `open-meteo:${latitude},${longitude}`,
    };
}
