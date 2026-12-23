import type { LatLngLiteral } from "leaflet";
import type { QueryParams } from "#app/state/query.ts";
import type { JumpRunJumper, JumpRunSettings } from "#app/map/types.ts";

type MapQueryKey = Extract<keyof QueryParams, `map_${string}`>;

export interface MapStateValues {
    map_satellite: boolean;
    map_zoom: number;
    map_center_lat: number | null;
    map_center_lon: number | null;
    map_full_window: boolean;
    map_wind: string;
    map_run_start: LatLngLiteral | null;
    map_run_automatic: boolean;
    map_jumpers: JumpRunJumper[];
    map_next_jumper: JumpRunJumper;
    map_run_settings: JumpRunSettings;
}

export type MapStateKey = keyof MapStateValues;

/** Object properties stored as individual URL parameters. */
const MAP_FIELDS = {
    map_run_start: { lat: "map_run_start_lat", lng: "map_run_start_lon" },
    map_next_jumper: {
        speedKmh: "map_next_jumper_speed",
        openingHeight: "map_next_jumper_opening_height",
    },
    map_run_settings: {
        direction: "map_run_direction",
        speedKmh: "map_run_speed",
        separationSeconds: "map_run_separation",
        exitHeight: "map_run_exit_height",
        wingsuitGlideRatio: "map_wingsuit_glide_ratio",
        wingsuitDescentRateMps: "map_wingsuit_descent_rate",
        canopyGlideRatio: "map_canopy_glide_ratio",
        canopyDescentRateMps: "map_canopy_descent_rate",
    },
};

export function isMapRunCleared(params: QueryParams) {
    return (
        params.map_run_start_lat === "null" &&
        params.map_run_start_lon === "null"
    );
}

export function mapQueryKeys(key: MapStateKey): MapQueryKey[] {
    return key in MAP_FIELDS
        ? (Object.values(
              MAP_FIELDS[key as keyof typeof MAP_FIELDS],
          ) as MapQueryKey[])
        : [key as MapQueryKey];
}

/** Decode plain URL values. Validation and defaults belong to the caller. */
export function readMapQuery<K extends MapStateKey>(
    params: QueryParams,
    key: K,
    fallback?: MapStateValues[K],
): MapStateValues[K] | undefined {
    return decodeMapQuery(params, key, fallback) as
        | MapStateValues[K]
        | undefined;
}

function decodeMapQuery(
    params: QueryParams,
    key: MapStateKey,
    fallback: unknown,
): unknown {
    if (key in MAP_FIELDS) {
        const fields = MAP_FIELDS[key as keyof typeof MAP_FIELDS];
        if (key === "map_run_start" && isMapRunCleared(params)) return null;
        return Object.fromEntries(
            Object.entries(fields).map(([property, field]) => [
                property,
                params[field as MapQueryKey] === undefined && fallback
                    ? Object.entries(fallback).find(
                          ([key]) => key === property,
                      )?.[1]
                    : readNumber(params[field as MapQueryKey]),
            ]),
        );
    }
    const text = params[key as MapQueryKey];
    if (text === undefined) return undefined;
    if (key === "map_jumpers") {
        if (text === "") return [];
        return text.split("_").map((row) => {
            const cells = /^s([^h]*)h([^h]*)$/.exec(row);
            return {
                speedKmh: readNumber(cells?.[1]),
                openingHeight: readNumber(cells?.[2]),
            };
        });
    }
    if (key === "map_wind") return text;
    if (["map_satellite", "map_full_window", "map_run_automatic"].includes(key))
        return text === "true" ? true : text === "false" ? false : undefined;
    return text === "null" ? null : readNumber(text);
}

function readNumber(text: string | undefined) {
    return text?.trim() ? Number(text) : NaN;
}

/** Encode objects as scalar fields and jumper lists as s<speed>h<height> rows. */
export function writeMapQuery<K extends MapStateKey>(
    key: K,
    value: MapStateValues[K] | undefined,
): QueryParams {
    if (key in MAP_FIELDS) {
        const fields = MAP_FIELDS[key as keyof typeof MAP_FIELDS];
        return Object.fromEntries(
            Object.entries(fields).map(([property, field]) => [
                field,
                value === undefined
                    ? undefined
                    : value === null
                      ? "null"
                      : String(
                            Object.entries(value).find(
                                ([key]) => key === property,
                            )?.[1],
                        ),
            ]),
        );
    }
    return {
        [key]:
            value === undefined
                ? undefined
                : key === "map_jumpers"
                  ? (value as JumpRunJumper[])
                        .map(
                            (jumper: JumpRunJumper) =>
                                `s${jumper.speedKmh}h${jumper.openingHeight}`,
                        )
                        .join("_")
                  : String(value),
    };
}
