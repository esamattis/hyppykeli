import { z } from "zod/mini";
import type { OpenMeteoWeatherData } from "#app/weather/providers/openMeteo.ts";
import type { ResponseCacheTiming } from "#app/shared/fetchCached.ts";
import type {
    RoadStationObservations,
    RoadStationHistory,
} from "#app/weather/providers/digitraffic.ts";

const MINUTE = 60_000;

const measuredValueSchema = z.object({ measuredTime: z.string() });

/** The newest measurement time among the values that have one. */
function latestMeasurement(values: unknown[]) {
    return Math.max(
        ...values.flatMap((value) => {
            // The provider logs invalid values when it reads them.
            const { data } = measuredValueSchema.safeParse(value);
            return data ? [Date.parse(data.measuredTime)] : [];
        }),
    );
}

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
): ResponseCacheTiming<string> {
    return {
        ...CACHE_POLICIES.fmiForecast,
        key: `fmi:forecast:${coordinates}:${range}:${startTime.toDateString()}`,
    };
}

export function fmiObservationCache(
    station: string,
    startTime: Date,
): ResponseCacheTiming<string> {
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

export const ROAD_OBSERVATION_CACHE: ResponseCacheTiming<RoadStationObservations> =
    {
        ...CACHE_POLICIES.groundObservations,
        measurementTime: (data) => latestMeasurement(data.sensorValues),
    };

export function roadHistoryCache(
    station: string,
    startTime: Date,
): ResponseCacheTiming<RoadStationHistory> {
    return {
        ...CACHE_POLICIES.groundObservations,
        key: `digitraffic:history:${station}:${observationRange(startTime)}`,
        measurementTime: (data) => latestMeasurement(data.values),
    };
}

export function openMeteoCache(
    latitude: number,
    longitude: number,
): ResponseCacheTiming<OpenMeteoWeatherData> {
    return {
        ...CACHE_POLICIES.openMeteoForecast,
        key: `open-meteo:${latitude},${longitude}`,
    };
}
