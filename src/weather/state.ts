import { QUERY_PARAMS } from "#app/state/query.ts";
import { parseGroundObservations } from "#app/manual/overrides.ts";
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
import type {
    WeatherData,
    MetarData,
    OpenMeteoWeatherData,
} from "#app/weather/types.ts";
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

export const OBSERVATIONS = computed(() => {
    const live = LIVE_OBSERVATIONS.value;
    const overrides = parseGroundObservations(
        QUERY_PARAMS.value.MANUAL_ground_obs,
    );
    if (!overrides) return live;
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
    return [
        ...edited,
        ...live.filter((observation) => observation.time.getTime() < cutoff),
    ];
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

        if (obs && (obs.source === "mock" || hasValidWindData(obs))) {
            return OBSERVATIONS.value[0];
        }

        const metar = METAR_OBSERVATION.value;
        if (hasValidAverageWindData(metar)) return metar;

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

export const METARS = computed(() => {
    const text = QUERY_PARAMS.value.MANUAL_metar?.trim();
    if (!text) return LIVE_METARS.value;
    try {
        return parseMetarMessages([text]);
    } catch {
        return LIVE_METARS.value;
    }
});

export const METAR_OBSERVATION: ReadonlySignal<WeatherData | undefined> =
    computed(() => {
        const metar = METARS.value?.[0];
        if (metar) {
            const metarWeather: WeatherData = {
                source: "metar",
                time: metar.time,
                gust: isNullish(metar.wind.gust)
                    ? undefined
                    : knotsToMs(metar.wind.gust),
                speed: isNullish(metar.wind.speed)
                    ? undefined
                    : knotsToMs(metar.wind.speed),
                direction:
                    typeof metar.wind.direction === "number"
                        ? metar.wind.direction
                        : undefined,
                temperature: metar.temperature,
                dewPoint: metar.dewpoint,
            };
            return metarWeather;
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
        if (explicit) return explicit;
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
    if (!coordinates) return undefined;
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
    const errors = [] as string[];
    pendingErrors = errors;
    return () => {
        if (pendingErrors !== errors) return;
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
        if (!pendingErrors.includes(msg)) pendingErrors.push(msg);
    } else if (!ERRORS.value.includes(msg)) {
        ERRORS.value = [...ERRORS.value, msg];
    }
}

export const OM_DATA = signal<OpenMeteoWeatherData | null>(null);
