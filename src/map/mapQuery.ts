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

interface MapStateCodec<T> {
    keys: MapQueryKey[];
    /** Undefined when the parameters hold no usable value. */
    decode: (params: QueryParams, fallback?: T) => T | undefined;
    encode: (value: T | undefined) => QueryParams;
}

// These codecs are plain functions instead of Zod schemas: the landing page and
// the browser-side test helpers need this module without runtime imports.
const MAP_CODECS: {
    [K in MapStateKey]: MapStateCodec<MapStateValues[K]>;
} = {
    map_satellite: scalarCodec("map_satellite", readBoolean),
    map_zoom: scalarCodec("map_zoom", readZoom),
    map_center_lat: scalarCodec("map_center_lat", readNullableNumber),
    map_center_lon: scalarCodec("map_center_lon", readNullableNumber),
    map_full_window: scalarCodec("map_full_window", readBoolean),
    map_wind: scalarCodec("map_wind", (text) => text),
    map_run_start: runStartCodec(),
    map_run_automatic: scalarCodec("map_run_automatic", readBoolean),
    map_jumpers: scalarCodec("map_jumpers", readJumpers, formatJumpers),
    map_next_jumper: recordCodec(
        {
            speedKmh: "map_next_jumper_speed",
            openingHeight: "map_next_jumper_opening_height",
        },
        (read) => ({
            speedKmh: read("speedKmh"),
            openingHeight: read("openingHeight"),
        }),
    ),
    map_run_settings: recordCodec(
        {
            direction: "map_run_direction",
            speedKmh: "map_run_speed",
            separationSeconds: "map_run_separation",
            exitHeight: "map_run_exit_height",
            wingsuitGlideRatio: "map_wingsuit_glide_ratio",
            wingsuitDescentRateMps: "map_wingsuit_descent_rate",
            canopyGlideRatio: "map_canopy_glide_ratio",
            canopyDescentRateMps: "map_canopy_descent_rate",
        },
        (read) => ({
            direction: read("direction"),
            speedKmh: read("speedKmh"),
            separationSeconds: read("separationSeconds"),
            exitHeight: read("exitHeight"),
            wingsuitGlideRatio: read("wingsuitGlideRatio"),
            wingsuitDescentRateMps: read("wingsuitDescentRateMps"),
            canopyGlideRatio: read("canopyGlideRatio"),
            canopyDescentRateMps: read("canopyDescentRateMps"),
        }),
    ),
};

export function isMapRunCleared(params: QueryParams) {
    return (
        params.map_run_start_lat === "null" &&
        params.map_run_start_lon === "null"
    );
}

export function mapQueryKeys(key: MapStateKey): MapQueryKey[] {
    return MAP_CODECS[key].keys;
}

/** Decode plain URL values. Validation and defaults belong to the caller. */
export function readMapQuery<K extends MapStateKey>(
    params: QueryParams,
    key: K,
    fallback?: MapStateValues[K],
): MapStateValues[K] | undefined {
    return MAP_CODECS[key].decode(params, fallback);
}

/** Encode objects as scalar fields and jumper lists as s<speed>h<height> rows. */
export function writeMapQuery<K extends MapStateKey>(
    key: K,
    value: MapStateValues[K] | undefined,
): QueryParams {
    return MAP_CODECS[key].encode(value);
}

/** A value stored in a single URL parameter of the same name. */
function scalarCodec<T>(
    key: MapQueryKey,
    parse: (text: string) => T | undefined,
    format: (value: T) => string = String,
): MapStateCodec<T> {
    return {
        keys: [key],
        decode(params) {
            const text = params[key];
            return text === undefined ? undefined : parse(text);
        },
        encode(value) {
            return { [key]: value === undefined ? undefined : format(value) };
        },
    };
}

/** An object of numbers, with each property in its own URL parameter. */
function recordCodec<P extends string, T extends Record<P, number>>(
    fields: Record<P, MapQueryKey>,
    build: (read: (property: P) => number) => T,
): MapStateCodec<T> {
    const entries = Object.entries<MapQueryKey>(fields);
    return {
        keys: entries.map(([, field]) => field),
        decode(params, fallback) {
            return build((property) => {
                const text = params[fields[property]];
                return text === undefined && fallback
                    ? fallback[property]
                    : readNumber(text);
            });
        },
        encode(value) {
            const properties = new Map(Object.entries(value ?? {}));
            return Object.fromEntries(
                entries.map(([property, field]) => [
                    field,
                    value === undefined
                        ? undefined
                        : String(properties.get(property)),
                ]),
            );
        },
    };
}

/** Like a record, except that a cleared run is stored as "null". */
function runStartCodec(): MapStateCodec<LatLngLiteral | null> {
    const position = recordCodec(
        { lat: "map_run_start_lat", lng: "map_run_start_lon" },
        (read) => ({ lat: read("lat"), lng: read("lng") }),
    );

    return {
        keys: position.keys,
        decode(params, fallback) {
            return isMapRunCleared(params)
                ? null
                : position.decode(params, fallback ?? undefined);
        },
        encode(value) {
            if (value === null) {
                return Object.fromEntries(
                    position.keys.map((field) => [field, "null"]),
                );
            }

            return position.encode(value);
        },
    };
}

function readNumber(text: string | undefined) {
    return text?.trim() ? Number(text) : NaN;
}

function readNullableNumber(text: string) {
    return text === "null" ? null : readNumber(text);
}

/** The zoom level cannot be cleared. */
function readZoom(text: string) {
    return text === "null" ? undefined : readNumber(text);
}

function readBoolean(text: string) {
    if (text === "true") {
        return true;
    }

    return text === "false" ? false : undefined;
}

function readJumpers(text: string): JumpRunJumper[] {
    if (text === "") {
        return [];
    }

    return text.split("_").map((row) => {
        const cells = /^s([^h]*)h([^h]*)$/.exec(row);
        return {
            speedKmh: readNumber(cells?.[1]),
            openingHeight: readNumber(cells?.[2]),
        };
    });
}

function formatJumpers(jumpers: JumpRunJumper[]) {
    return jumpers
        .map((jumper) => `s${jumper.speedKmh}h${jumper.openingHeight}`)
        .join("_");
}
