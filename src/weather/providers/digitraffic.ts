import { z } from "zod/mini";
import {
    CACHE_POLICIES,
    ROAD_OBSERVATION_CACHE,
    roadHistoryCache,
} from "#app/weather/providers/cachePolicies.ts";
import { fetchJSON } from "#app/shared/fetchJSON.ts";
import { parseElements } from "#app/shared/values.ts";
import type { WeatherData } from "#app/weather/types.ts";

const sensorValueSchema = z.object({
    id: z.number(),
    name: z.string(),
    measuredTime: z.string(),
    value: z.nullish(z.number()),
});

type RoadSensorValue = z.infer<typeof sensorValueSchema>;

const historyValueSchema = z.object({
    id: z.number(),
    measuredTime: z.string(),
    value: z.nullish(z.number()),
});

// Sensor and history values are checked one by one where they are read, so
// that a bad one does not reject the whole response.
const roadObservationsSchema = z.looseObject({
    dataUpdatedTime: z.string(),
    sensorValues: z.array(z.unknown()),
});

const roadHistorySchema = z.looseObject({
    values: z.array(z.unknown()),
});

const roadStationInfoSchema = z.looseObject({
    geometry: z.looseObject({ coordinates: z.array(z.unknown()) }),
    properties: z.looseObject({
        names: z.looseObject({ fi: z.string() }),
    }),
});

export type RoadStationObservations = z.infer<typeof roadObservationsSchema>;

export type RoadStationHistory = z.infer<typeof roadHistorySchema>;

const HEADERS = { "Digitraffic-User": "hyppykeli.fi" };

export async function fetchRoadStationInfo(
    roadsid: string,
    cacheOnly: boolean = false,
    signal?: AbortSignal,
    forceFetch: boolean = false,
) {
    const data = await fetchJSON(
        `https://tie.digitraffic.fi/api/weather/v1/stations/${roadsid}`,
        {
            headers: HEADERS,
            cacheOnly,
            signal,
            forceFetch,
            cache: {
                ...CACHE_POLICIES.stationMetadata,
                schema: roadStationInfoSchema,
            },
        },
    );
    if (!data) {
        return;
    }

    return {
        coordinates: `${data.geometry.coordinates[1]},${data.geometry.coordinates[0]}`,
        name: data.properties.names.fi + " (Digitraffic)",
    };
}

interface RequestOptions {
    cacheOnly: boolean;
    signal: AbortSignal | undefined;
    forceFetch: boolean;
}

function fetchRoadHistory(
    roadsid: string,
    obsStartTime: Date,
    options: RequestOptions,
) {
    const params = new URLSearchParams({
        from: obsStartTime.toISOString(),
        to: new Date().toISOString(),
    });

    return fetchJSON(
        // `https://tie.digitraffic.fi/api/beta/weather-history-data/${roadsid}?` +
        `https://tie.digitraffic.fi/api/weather/v1/stations/${roadsid}/data/history?${params}`,
        {
            ...options,
            headers: HEADERS,
            cache: {
                ...roadHistoryCache(roadsid, obsStartTime),
                schema: roadHistorySchema,
            },
        },
    );
}

function fetchLatestObservations(roadsid: string, options: RequestOptions) {
    return fetchJSON(
        `https://tie.digitraffic.fi/api/weather/v1/stations/${roadsid}/data`,
        {
            ...options,
            headers: HEADERS,
            cache: {
                ...ROAD_OBSERVATION_CACHE,
                schema: roadObservationsSchema,
            },
        },
    );
}

function findSensors(data: RoadStationObservations) {
    const sensors = parseElements(
        data.sensorValues,
        sensorValueSchema,
        "road station sensor values",
    );

    const find = (name: string): RoadSensorValue | undefined =>
        sensors.find((sensor) => sensor.name === name);

    return {
        gust: find("MAKSIMITUULI"),
        wind: find("KESKITUULI"),
        windDirection: find("TUULENSUUNTA"),
        temperature: find("ILMA"),
        dewPoint: find("KASTEPISTE"),
    };
}

type RoadSensors = ReturnType<typeof findSensors>;

function currentObservation(
    data: RoadStationObservations,
    sensors: RoadSensors,
): WeatherData {
    return {
        source: "roads",
        speed: sensors.wind?.value ?? undefined,
        gust: sensors.gust?.value ?? undefined,
        direction: sensors.windDirection?.value ?? undefined,
        temperature: sensors.temperature?.value ?? undefined,
        dewPoint: sensors.dewPoint?.value ?? undefined,
        time: new Date(data.dataUpdatedTime),
    };
}

/** One observation per gust value, newest first. */
function historyObservations(
    history: RoadStationHistory,
    sensors: RoadSensors,
    gustId: number,
): WeatherData[] {
    const values = parseElements(
        history.values,
        historyValueSchema,
        "road station history values",
    );
    const gusts = values.filter((value) => value.id === gustId);

    const observations = gusts.map((gust): WeatherData => {
        const simultaneous = values.filter(
            (value) => value.measuredTime === gust.measuredTime,
        );

        const valueOf = (id: number | undefined) =>
            simultaneous.find((value) => value.id === id)?.value ?? undefined;

        return {
            source: "roads",
            time: new Date(gust.measuredTime),
            gust: gust.value ?? undefined,
            speed: valueOf(sensors.wind?.id),
            direction: valueOf(sensors.windDirection?.id),
            temperature: valueOf(sensors.temperature?.id),
            dewPoint: valueOf(sensors.dewPoint?.id),
        };
    });

    return observations.reverse();
}

export async function fetchRoadObservations(
    roadsid: string,
    obsStartTime: Date,
    onCurrent: (observations: WeatherData[]) => void,
    cacheOnly: boolean = false,
    signal?: AbortSignal,
    forceFetch: boolean = false,
) {
    const options = { cacheOnly, signal, forceFetch };

    // load in background as not so important
    const historyPromise = fetchRoadHistory(roadsid, obsStartTime, options);
    const data = await fetchLatestObservations(roadsid, options);

    if (!data) {
        return { observations: [], hasHistory: false };
    }

    const sensors = findSensors(data);
    const current = currentObservation(data, sensors);
    onCurrent([current]);

    const history = await historyPromise;
    if (!history || !sensors.gust) {
        return { observations: [current], hasHistory: false };
    }

    const earlier = historyObservations(history, sensors, sensors.gust.id);

    return { observations: [current, ...earlier], hasHistory: true };
}
