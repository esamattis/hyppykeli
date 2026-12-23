import { MANUAL_GROUND_OBSERVATIONS } from "#app/manual/overrides.ts";
import { draftFieldName } from "#app/manual/draftFields.ts";
import { LIVE_OBSERVATIONS, OBSERVATIONS } from "#app/weather/state.ts";
import type { ManualObservation } from "#app/manual/overrides.ts";
import type { WeatherData } from "#app/weather/types.ts";

export const GROUND_KEYS = ["gust", "speed", "direction"] as const;

export type GroundKey = (typeof GROUND_KEYS)[number];

export const GROUND_PREFIX = "MANUAL_ground_obs";

export interface ManualObservationInput {
    gust: string;
    speed: string;
    direction: string;
    age: number;
}

export function groundFieldNames(count: number) {
    return Array.from({ length: count }, (_, index) =>
        GROUND_KEYS.map((key) => draftFieldName(GROUND_PREFIX, index, key)),
    ).flat();
}

export function toObservationInputs(observations: ManualObservation[]) {
    return observations.map(({ gust, speed, direction, age }) => ({
        gust: gust !== undefined && gust >= 0 ? gust.toString() : "",
        speed: speed !== undefined && speed >= 0 ? speed.toString() : "",
        direction: direction?.toString() ?? "",
        age,
    }));
}

/** Readings of the last hour with their age in minutes, to one decimal. */
export function lastHourObservations(observations: WeatherData[], now: number) {
    return observations
        .filter((observation) => {
            const age = now - observation.time.getTime();
            return age >= 0 && age <= 60 * 60 * 1000;
        })
        .map((observation) => ({
            ...observation,
            age: Math.round((now - observation.time.getTime()) / 6000) / 10,
        }));
}

/** Manual rows, with their empty cells filled from the observations. */
function mergeSavedRows(saved: ManualObservation[]) {
    const merged = OBSERVATIONS.value;

    return saved.map((row, index) => ({
        ...merged[index],
        ...row,
        gust: row.gust ?? merged[index]?.gust,
        speed: row.speed ?? merged[index]?.speed,
        direction: row.direction ?? merged[index]?.direction,
    }));
}

/** Provide an editable hour even when the station has no recent data. */
function emptyHour(): ManualObservation[] {
    return Array.from({ length: 7 }, (_, index) => ({ age: index * 10 }));
}

export function currentGroundObservations(
    now: number = Date.now(),
    useManual: boolean = true,
) {
    const saved = useManual ? MANUAL_GROUND_OBSERVATIONS.value : undefined;
    if (saved) {
        return toObservationInputs(mergeSavedRows(saved));
    }

    const source = useManual ? OBSERVATIONS.value : LIVE_OBSERVATIONS.value;
    const recent = lastHourObservations(source, now);

    return toObservationInputs(recent.length ? recent : emptyHour());
}

export function serializeObservations(observations: ManualObservationInput[]) {
    return (
        observations
            .map(({ gust, speed, direction, age }) =>
                [gust.trim(), speed.trim(), direction.trim(), age].join(","),
            )
            .join(";") || undefined
    );
}
