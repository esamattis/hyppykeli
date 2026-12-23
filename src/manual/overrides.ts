import { QUERY_PARAMS } from "#app/state/query.ts";
import { computed } from "@preact/signals";
import type {
    OpenMeteoPressureLevel,
    WeatherData,
} from "#app/weather/types.ts";

export interface ManualObservation {
    gust?: number;
    speed?: number;
    direction?: number;
    age: number;
}

export interface ManualUpperWindInput {
    pressure?: OpenMeteoPressureLevel;
    /** Metres above the dropzone; empty values use the forecast height. */
    height: string;
    speed: string;
    direction: string;
}

export const MANUAL_ACTIVE = computed(() =>
    [
        QUERY_PARAMS.value.MANUAL_ground_obs,
        QUERY_PARAMS.value.MANUAL_metar,
        QUERY_PARAMS.value.MANUAL_upper_winds,
    ].some((value) => !!value?.trim()),
);

/**
 * Decode seven altitude rows: speed, direction, height above the DZ.
 * Empty cells use forecast defaults; invalid overrides use live data.
 */
export function parseUpperWinds(
    text: string | undefined,
): ManualUpperWindInput[] | undefined {
    if (!text?.trim()) return undefined;
    const rows = text.split(";").map((row) => row.split(","));
    if (rows.length !== 7) return undefined;
    const winds = [];
    for (const row of rows) {
        if (row.length !== 3) return undefined;
        const [speed = "", direction = "", height = ""] = row.map((value) =>
            value.trim(),
        );
        if (
            [speed, direction, height].some(
                (value) => value && !Number.isFinite(Number(value)),
            ) ||
            (speed && Number(speed) < 0) ||
            (direction && (Number(direction) < 0 || Number(direction) > 360))
        )
            return undefined;
        winds.push({
            speed,
            direction,
            height,
        });
    }
    return winds;
}

/**
 * Decode newest-first rows: gust, average speed, direction, age in minutes.
 * Empty wind values use live observations. Invalid overrides use live data.
 */
export function parseGroundObservations(
    text: string | undefined,
): ManualObservation[] | undefined {
    if (!text?.trim()) return undefined;
    const rows = text.split(";").map((row) => row.split(","));
    const observations: ManualObservation[] = [];
    for (const row of rows) {
        if (row.length !== 4 || !row[3]?.trim()) return undefined;
        const numbers = row.map((value) =>
            value.trim() ? Number(value) : undefined,
        );
        const [gust, speed, direction, age] = numbers;
        if (
            numbers.some(
                (value) => value !== undefined && !Number.isFinite(value),
            ) ||
            (gust !== undefined && gust < 0) ||
            (speed !== undefined && speed < 0) ||
            (direction !== undefined && (direction < -1 || direction > 360)) ||
            age === undefined ||
            age < 0 ||
            age > 60
        )
            return undefined;
        observations.push({ gust, speed, direction, age });
    }
    return observations.sort((a, b) => a.age - b.age);
}

export function mockAllEntries(target: WeatherData[]) {
    mockEntries({
        target: target,
        targetKey: "direction",
        queryKey: "__directions",
    });

    mockEntries({
        target: target,
        targetKey: "gust",
        queryKey: "__gusts",
    });

    mockEntries({
        target: target,
        targetKey: "speed",
        queryKey: "__speeds",
    });
}

function mockEntries(params: {
    queryKey: "__directions" | "__gusts" | "__speeds";
    targetKey: "direction" | "gust" | "speed";
    target: WeatherData[];
}) {
    // do not allow mocking on the production site
    if (location.hostname === "hyppykeli.fi") {
        return;
    }

    const mock =
        QUERY_PARAMS.value[params.queryKey]
            ?.split(",")
            .map((num) => Number(num))
            .reverse() ?? [];

    let index = 0;
    for (const value of mock) {
        const entry = params.target[index];
        if (entry) {
            entry[params.targetKey] = value;
        }
        index++;
    }
}
