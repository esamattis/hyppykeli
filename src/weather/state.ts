import { QUERY_PARAMS } from "#app/state/query.ts";
import { MANUAL_GROUND_OBSERVATIONS } from "#app/manual/overrides.ts";
import type { ManualObservation } from "#app/manual/overrides.ts";
import { isNullish } from "#app/shared/values.ts";
import { parseCoordinates } from "#app/shared/coordinates.ts";
import { t } from "#app/i18n/index.ts";
import {
    hasValidAverageWindData,
    hasValidWindData,
    knotsToMs,
} from "#app/weather/calculations.ts";
import { parseMetarMessages } from "#app/weather/metarMessages.ts";
import { computed, signal } from "@preact/signals";
import type { WeatherData, MetarData } from "#app/weather/types.ts";
import type { OpenMeteoWeatherData } from "#app/weather/providers/openMeteo.ts";
import type { GeographicPosition } from "#app/shared/coordinates.ts";
import type { Signal, ReadonlySignal } from "@preact/signals";

export const LOADING = signal<number>(0);

export const STALE_FORECASTS = signal<boolean>(true);

export const STATION_NAME = signal<string | undefined>(undefined);

export const LIVE_OBSERVATIONS = signal<WeatherData[]>([]);

/**
 * Current modelled surface weather used only when station observations are
 * unavailable. It must not be included in OBSERVATIONS or the observations
 * chart would present a forecast as a measurement.
 */
export const OPEN_METEO_CURRENT: Signal<WeatherData | undefined> =
    signal(undefined);

/** Replace the last hour of readings with the manually edited rows. */
function applyGroundOverrides(
    live: WeatherData[],
    overrides: ManualObservation[],
): WeatherData[] {
    const now = Date.now();
    const cutoff = now - 60 * 60 * 1000;

    const recent = live.filter(
        (observation) => observation.time.getTime() >= cutoff,
    );

    const edited = overrides.map(({ age, gust, speed, direction }, index) => ({
        ...recent[index],
        source: "mock" as const,
        time: new Date(now - age * 60 * 1000),
        gust: gust ?? recent[index]?.gust,
        speed: speed ?? recent[index]?.speed,
        direction: direction ?? recent[index]?.direction,
    }));

    const older = live.filter(
        (observation) => observation.time.getTime() < cutoff,
    );

    return [...edited, ...older];
}

export const OBSERVATIONS = computed(() => {
    const live = LIVE_OBSERVATIONS.value;

    const overrides = MANUAL_GROUND_OBSERVATIONS.value;
    // Ages are relative to now: saving the same rows again must refresh the times.
    void QUERY_PARAMS.value;
    if (!overrides) {
        return live;
    }

    return applyGroundOverrides(live, overrides);
});

export const HAS_WIND_OBSERVATIONS = computed(() => {
    let count = 0;

    for (const obs of OBSERVATIONS.value) {
        if (hasValidWindData(obs)) {
            count++;
        }

        // At least two observations with wind data
        if (count > 1) {
            return true;
        }
    }

    return false;
});

export const HOVERED_OBSERVATION: Signal<WeatherData | undefined> =
    signal(undefined);

export const LATEST_OBSERVATION: ReadonlySignal<WeatherData | undefined> =
    computed(() => {
        const obs = OBSERVATIONS.value[0];

        const usable = obs && (obs.source === "mock" || hasValidWindData(obs));
        if (usable) {
            return obs;
        }

        const metar = METAR_OBSERVATION.value;
        if (hasValidAverageWindData(metar)) {
            return metar;
        }

        const model = OPEN_METEO_CURRENT.value;
        return hasValidWindData(model) ? model : undefined;
    });

export const FORECASTS = signal<WeatherData[]>([]);

export const FORECAST_SOURCE: Signal<"FMI" | "Open-Meteo" | null> =
    signal(null);

export function weatherSourceLabel(source: WeatherData["source"] | undefined) {
    switch (source) {
        case "fmi":
            return "FMI";
        case "roads":
            return "Fintraffic";
        case "metar":
            return "METAR";
        case "openmeteo":
            return t("source.openMeteoModeled");
        case "mock":
            return t("source.manualMode");
        case "forecast":
            return FORECAST_SOURCE.value;
        default:
            return null;
    }
}

export const OBSERVATION_SOURCE = computed(() =>
    weatherSourceLabel(OBSERVATIONS.value[0]?.source),
);

export const WIND_SOURCE = computed(() =>
    weatherSourceLabel(LATEST_OBSERVATION.value?.source),
);

export const HOURLY_CLOUD_FORECASTS: Signal<WeatherData[]> = computed(() => {
    const currentHour = new Date();
    currentHour.setMinutes(0, 0, 0);
    return FORECASTS.value
        .filter(
            (forecast) =>
                forecast.time.getTime() >= currentHour.getTime() &&
                forecast.time.getMinutes() === 0,
        )
        .slice(0, 48);
});

export const LIVE_METARS = signal<MetarData[] | undefined>(undefined);

// Separate from the parsing, so that unrelated query changes do not parse and
// report an invalid METAR again.
const MANUAL_METAR_TEXT = computed(() =>
    QUERY_PARAMS.value.MANUAL_metar?.trim(),
);

const MANUAL_METARS = computed(() => {
    const text = MANUAL_METAR_TEXT.value;
    if (!text) {
        return undefined;
    }

    try {
        return parseMetarMessages([text]);
    } catch (error) {
        console.warn("Ignoring invalid MANUAL_metar", { text, error });
        return undefined;
    }
});

export const METARS = computed(() => MANUAL_METARS.value ?? LIVE_METARS.value);

function optionalKnotsToMs(knots: number | null | undefined) {
    return isNullish(knots) ? undefined : knotsToMs(knots);
}

function toMetarWeather(metar: MetarData): WeatherData {
    const { direction } = metar.wind;

    return {
        source: "metar",
        time: metar.time,
        gust: optionalKnotsToMs(metar.wind.gust),
        speed: optionalKnotsToMs(metar.wind.speed),
        direction: typeof direction === "number" ? direction : undefined,
        temperature: metar.temperature,
        dewPoint: metar.dewpoint,
    };
}

export const METAR_OBSERVATION: ReadonlySignal<WeatherData | undefined> =
    computed(() => {
        const metar = METARS.value?.[0];
        if (metar) {
            return toMetarWeather(metar);
        }
    });

export const STATION_COORDINATES = signal<string | null>(null);

/**
 * Shared target for forecasts, map centring, and automatic jump-run placement.
 * Prefer a valid query coordinate pair, then the FMI or Fintraffic station.
 */
export const LANDING_COORDINATES: ReadonlySignal<GeographicPosition | null> =
    computed(() => {
        const { lat, lon } = QUERY_PARAMS.value;
        const explicit = parseCoordinates(lat, lon);
        if (explicit) {
            return explicit;
        }

        const station = STATION_COORDINATES.value?.split(",");
        return station?.length === 2
            ? parseCoordinates(station[0], station[1])
            : null;
    });

export const FORECAST_COORDINATES: ReadonlySignal<string | null> = computed(
    () => {
        const coordinates = LANDING_COORDINATES.value;
        return coordinates ? `${coordinates.lat},${coordinates.lng}` : null;
    },
);

export const FORECAST_LOCATION_NAME = signal<string | null>(null);

export const FMI_FORECAST_NAME = signal<string | undefined>(undefined);

function nonEmpty(value: string | null | undefined) {
    return value?.trim() || undefined;
}

function formatCoordinates(coordinates: string | null) {
    if (!coordinates) {
        return undefined;
    }

    const [latitudeText, longitudeText] = coordinates.split(",");
    const latitude = Number(latitudeText);
    const longitude = Number(longitudeText);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
        return undefined;
    }

    return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
}

/**
 * Display name precedence: explicit name, ICAO code, FMI forecast location,
 * observation station, forecast coordinates, and finally the app name.
 */
export const NAME = computed(
    () =>
        nonEmpty(QUERY_PARAMS.value.name) ??
        nonEmpty(QUERY_PARAMS.value.icaocode) ??
        nonEmpty(FMI_FORECAST_NAME.value) ??
        nonEmpty(STATION_NAME.value)?.replace(
            / \((?:FMI|Digitraffic)\)$/,
            "",
        ) ??
        formatCoordinates(FORECAST_COORDINATES.value) ??
        "Hyppykeli",
);

export const ERRORS = signal<string[]>([]);

let pendingErrors: string[] | undefined;

// Publish the completed error report once, so cache checks do not clear and
// restore the same errors (and interrupt map interactions) every polling tick.
export function collectWeatherErrors() {
    const errors: string[] = [];
    pendingErrors = errors;
    return () => {
        if (pendingErrors !== errors) {
            return;
        }

        pendingErrors = undefined;
        const previous = ERRORS.peek();
        if (
            previous.length !== errors.length ||
            errors.some((error) => !previous.includes(error))
        ) {
            ERRORS.value = errors;
        }
    };
}

export function addError(msg: string) {
    if (pendingErrors) {
        if (!pendingErrors.includes(msg)) {
            pendingErrors.push(msg);
        }
    } else if (!ERRORS.value.includes(msg)) {
        ERRORS.value = [...ERRORS.value, msg];
    }
}

export const OM_DATA = signal<OpenMeteoWeatherData | null>(null);
