import { QUERY_PARAMS } from "#app/state/query.ts";
import { computed } from "@preact/signals";
import { z } from "zod/mini";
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

/** A cell is either empty or a finite number within the limits. */
function optionalCell(min: number = -Infinity, max: number = Infinity) {
    return z.string().check(
        z.trim(),
        z.refine((text) => {
            if (!text) {
                return true;
            }

            const value = Number(text);
            return Number.isFinite(value) && value >= min && value <= max;
        }),
    );
}

const upperWindRow = z.pipe(
    z.tuple([optionalCell(0), optionalCell(0, 360), optionalCell()]),
    z.transform(([speed, direction, height]) => ({ speed, direction, height })),
);

const upperWindRows = z.array(upperWindRow).check(z.length(7));

/** An empty cell becomes undefined; z.number() rejects NaN and infinities. */
function numberCell<Output>(schema: z.ZodMiniType<Output, number | undefined>) {
    return z.pipe(
        z.pipe(
            z.string(),
            z.transform((text) => (text.trim() ? Number(text) : undefined)),
        ),
        schema,
    );
}

const groundRow = z.pipe(
    z.tuple([
        numberCell(z.optional(z.number().check(z.minimum(0)))),
        numberCell(z.optional(z.number().check(z.minimum(0)))),
        numberCell(z.optional(z.number().check(z.minimum(-1), z.maximum(360)))),
        numberCell(z.number().check(z.minimum(0), z.maximum(60))),
    ]),
    z.transform(([gust, speed, direction, age]) => ({
        gust,
        speed,
        direction,
        age,
    })),
);

const groundRows = z.array(groundRow);

/** Split semicolon-separated rows of comma-separated cells. */
function splitRows(text: string) {
    return text.split(";").map((row) => row.split(","));
}

/**
 * Decode seven altitude rows: speed, direction, height above the DZ.
 * Empty cells use forecast defaults; invalid overrides use live data.
 */
export function parseUpperWinds(
    text: string | undefined,
): ManualUpperWindInput[] | undefined {
    if (!text?.trim()) {
        return undefined;
    }

    return upperWindRows.safeParse(splitRows(text)).data;
}

/**
 * Decode newest-first rows: gust, average speed, direction, age in minutes.
 * Empty wind values use live observations. Invalid overrides use live data.
 */
export function parseGroundObservations(
    text: string | undefined,
): ManualObservation[] | undefined {
    if (!text?.trim()) {
        return undefined;
    }

    const observations = groundRows.safeParse(splitRows(text)).data;
    return observations?.sort((a, b) => a.age - b.age);
}

// Separate signals for the texts, so that unrelated query changes do not parse
// and report an invalid override again.
const UPPER_WINDS_TEXT = computed(() => QUERY_PARAMS.value.MANUAL_upper_winds);
const GROUND_TEXT = computed(() => QUERY_PARAMS.value.MANUAL_ground_obs);

/** The upper winds of the URL; undefined when live data is used. */
export const MANUAL_UPPER_WINDS = computed(() => {
    const text = UPPER_WINDS_TEXT.value;
    const winds = parseUpperWinds(text);
    if (text?.trim() && !winds) {
        console.warn("Ignoring invalid MANUAL_upper_winds", text);
    }

    return winds;
});

/** The ground observations of the URL; undefined when live data is used. */
export const MANUAL_GROUND_OBSERVATIONS = computed(() => {
    const text = GROUND_TEXT.value;
    const observations = parseGroundObservations(text);
    if (text?.trim() && !observations) {
        console.warn("Ignoring invalid MANUAL_ground_obs", text);
    }

    return observations;
});

const MOCKED_VALUES = [
    { targetKey: "direction", queryKey: "__directions" },
    { targetKey: "gust", queryKey: "__gusts" },
    { targetKey: "speed", queryKey: "__speeds" },
] as const;

export function mockAllEntries(target: WeatherData[]) {
    for (const { targetKey, queryKey } of MOCKED_VALUES) {
        mockEntries({ target, targetKey, queryKey });
    }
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

    for (const [index, value] of mock.entries()) {
        const entry = params.target[index];
        if (entry) {
            entry[params.targetKey] = value;
        }
    }
}
