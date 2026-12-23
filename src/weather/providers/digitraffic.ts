import {
    CACHE_POLICIES,
    ROAD_OBSERVATION_CACHE,
    roadHistoryCache,
} from "#app/weather/providers/cachePolicies.ts";
import { fetchJSON } from "#app/shared/fetchJSON.ts";
import type { WeatherData } from "#app/weather/types.ts";

interface RoadSensorValue {
    id: number;
    stationId: number;
    name: string;
    shortName: string;
    measuredTime: string;
    value: number;
    unit: string;
}

export interface RoadStationObservations {
    id: number;
    dataUpdatedTime: string;
    sensorValues: RoadSensorValue[];
}

export interface RoadStationHistory {
    id: string;
    dataUpdatedTime: string;
    values: RoadStationHistoryValue[];
}

interface RoadStationHistoryValue {
    id: number;
    stationId: number;
    measuredTime: string;
    value: number;
}

interface RoadStationInfoDetailed {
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
        collectionInterval: number;
        names: {
            fi: string;
            sv: string;
            en: string;
        };
        roadAddress: {
            roadNumber: number;
            roadSection: number;
            distanceFromRoadSectionStart: number;
            carriageway: string;
            side: string;
            contractArea: string;
            contractAreaCode: number;
        };
        liviId: string;
        country: string | null;
        startTime: string;
        repairMaintenanceTime: string | null;
        annualMaintenanceTime: string | null;
        purpose: string | null;
        municipality: string;
        municipalityCode: number;
        province: string;
        provinceCode: number;
        stationType: string;
        master: boolean;
        sensors: number[];
    };
}

export async function fetchRoadStationInfo(
    roadsid: string,
    cacheOnly: boolean = false,
    signal?: AbortSignal,
    forceFetch: boolean = false,
) {
    const data: RoadStationInfoDetailed | undefined = await fetchJSON(
        `https://tie.digitraffic.fi/api/weather/v1/stations/${roadsid}`,
        {
            headers: { "Digitraffic-User": "hyppykeli.fi" },
            cacheOnly,
            signal,
            forceFetch,
            validate: (data) =>
                Array.isArray(data?.geometry?.coordinates) &&
                typeof data?.properties?.names?.fi === "string",
            cache: CACHE_POLICIES.stationMetadata,
        },
    );
    if (!data) return;

    return {
        coordinates: `${data.geometry.coordinates[1]},${data.geometry.coordinates[0]}`,
        name: data.properties.names.fi + " (Digitraffic)",
    };
}

export async function fetchRoadObservations(
    roadsid: string,
    obsStartTime: Date,
    onCurrent: (observations: WeatherData[]) => void,
    cacheOnly: boolean = false,
    signal?: AbortSignal,
    forceFetch: boolean = false,
) {
    // load in background as not so important
    const historyPromise: Promise<RoadStationHistory | undefined> = fetchJSON(
        // `https://tie.digitraffic.fi/api/beta/weather-history-data/${roadsid}?` +
        `https://tie.digitraffic.fi/api/weather/v1/stations/${roadsid}/data/history?` +
            new URLSearchParams({
                from: obsStartTime.toISOString(),
                to: new Date().toISOString(),
            }),
        {
            headers: {
                "Digitraffic-User": "hyppykeli.fi",
            },
            cacheOnly,
            signal,
            forceFetch,
            validate: (data) => Array.isArray(data?.values),
            cache: roadHistoryCache(roadsid, obsStartTime),
        },
    );

    const data: RoadStationObservations | undefined = await fetchJSON(
        `https://tie.digitraffic.fi/api/weather/v1/stations/${roadsid}/data`,
        {
            headers: {
                "Digitraffic-User": "hyppykeli.fi",
            },
            cacheOnly,
            signal,
            forceFetch,
            validate: (data) =>
                Array.isArray(data?.sensorValues) &&
                typeof data?.dataUpdatedTime === "string",
            cache: ROAD_OBSERVATION_CACHE,
        },
    );

    if (!data) {
        return { observations: [], hasHistory: false };
    }

    const gust = data.sensorValues.find((v) => v.name === "MAKSIMITUULI");
    const wind = data.sensorValues.find((v) => v.name === "KESKITUULI");
    const windDirection = data.sensorValues.find(
        (v) => v.name === "TUULENSUUNTA",
    );
    const temperature = data.sensorValues.find((v) => v.name === "ILMA");
    const dewPoint = data.sensorValues.find((v) => v.name === "KASTEPISTE");

    const obs: WeatherData = {
        source: "roads",
        speed: wind?.value,
        gust: gust?.value,
        direction: windDirection?.value,
        temperature: temperature?.value,
        dewPoint: dewPoint?.value,
        time: new Date(data.dataUpdatedTime),
    };

    onCurrent([obs]);

    const history = await historyPromise;
    if (!history) {
        return { observations: [obs], hasHistory: false };
    }

    if (!gust) {
        return { observations: [obs], hasHistory: false };
    }

    const gusts = history.values.filter((v) => v.id === gust.id);

    const combined: WeatherData[] = gusts.flatMap((roadObservation) => {
        // just pick gusts to get an single array of observations
        if (roadObservation.id !== gust.id) {
            return [];
        }

        const otherObservations = history.values.filter(
            (h) => h.measuredTime === roadObservation.measuredTime,
        );

        // find matching history for other values than the gust
        const windHistory = otherObservations.find(
            (ob) => ob.id === wind?.id,
        )?.value;

        const directionHistory = otherObservations.find(
            (ob) => ob.id === windDirection?.id,
        )?.value;

        const temperatureHistory = otherObservations.find(
            (ob) => ob.id === temperature?.id,
        )?.value;

        const dewPointHistory = otherObservations.find(
            (ob) => ob.id === dewPoint?.id,
        )?.value;

        return {
            source: "roads",
            time: new Date(roadObservation.measuredTime),
            gust: roadObservation.value,
            speed: windHistory,
            direction: directionHistory,
            temperature: temperatureHistory,
            dewPoint: dewPointHistory,
        };
    });

    combined.reverse();

    const full = [obs, ...combined];

    return { observations: full, hasHistory: true };
}
