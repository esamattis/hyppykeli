import { QUERY_PARAMS } from "#app/state/query.ts";
import { t } from "#app/i18n/index.ts";
import { mockAllEntries } from "#app/manual/overrides.ts";
import { parseMetarMessages } from "#app/weather/metarMessages.ts";
import { hasValidWindData } from "#app/weather/calculations.ts";
import {
    fetchRoadObservations,
    fetchRoadStationInfo,
} from "#app/weather/providers/digitraffic.ts";
import { fetchFlykMetar } from "#app/weather/providers/flyk.ts";
import {
    fetchFmiForecasts,
    fetchFmiObservations,
} from "#app/weather/providers/fmi.ts";
import {
    fetchHighWinds,
    getOpenMeteoSurfaceWeather,
} from "#app/weather/providers/openMeteo.ts";
import {
    FMI_FORECAST_NAME,
    FORECASTS,
    FORECAST_COORDINATES,
    FORECAST_LOCATION_NAME,
    FORECAST_SOURCE,
    LIVE_OBSERVATIONS,
    LIVE_METARS,
    LOADING,
    OM_DATA,
    OPEN_METEO_CURRENT,
    STALE_FORECASTS,
    STATION_COORDINATES,
    STATION_NAME,
    addError,
    collectWeatherErrors,
} from "#app/weather/state.ts";
import type { OpenMeteoWeatherData } from "#app/weather/providers/openMeteo.ts";
import type { WeatherData } from "#app/weather/types.ts";
import type { Signal } from "@preact/signals";

interface WeatherRefresh {
    key: string;
    controller: AbortController;
    promise: Promise<void>;
}

interface RefreshOptions {
    /** Read only cached responses, without network requests. */
    cacheOnly: boolean;
    signal: AbortSignal;
    forceFetch: boolean;
}

let publishedWeather: WeakMap<object, string | undefined> = new WeakMap();
let stationSettingsKey = "";
let hydratedSettingsKey = "";
let activeRefresh: WeatherRefresh | undefined;
let detailedForecastRefresh: WeatherRefresh | undefined;

// Expand the current location's forecast only after its detailed cloud table opens.
let detailedForecastSettingsKey = "";

/** Preserve signal identity when a cache check returns unchanged weather. */
function publish<T>(target: Signal<T>, value: T) {
    const serialized = JSON.stringify(value);
    if (
        publishedWeather.has(target) &&
        publishedWeather.get(target) === serialized
    ) {
        return;
    }

    publishedWeather.set(target, serialized);
    if (JSON.stringify(target.peek()) !== serialized) {
        target.value = value;
    }
}

function reportProviderError(error: unknown) {
    addError(error instanceof Error ? error.message : String(error));
}

function requestOptions(options: RefreshOptions) {
    return {
        ...options,
        onLoading(delta: number) {
            LOADING.value += delta;
        },
    };
}

function reportRefreshError(error: unknown, options: RefreshOptions) {
    if (!options.cacheOnly && !options.signal.aborted) {
        reportProviderError(error);
    }
}

function useObservations(observations: WeatherData[]) {
    mockAllEntries(observations);
    publish(LIVE_OBSERVATIONS, observations);
    return observations.some(hasValidWindData);
}

/** Resolve to true when the station returned usable wind observations. */
async function fetchFmiStation(
    fmisid: string,
    startTime: Date,
    options: RefreshOptions,
) {
    const selectedName =
        QUERY_PARAMS.value.name?.trim() || QUERY_PARAMS.value.icaocode?.trim();
    if (selectedName) {
        localStorage.setItem("previous_dz", selectedName);
    }

    try {
        const station = await fetchFmiObservations(fmisid, {
            ...requestOptions(options),
            startTime,
        });
        if (options.signal.aborted) {
            return false;
        }

        STATION_NAME.value = station.name;
        STATION_COORDINATES.value = station.coordinates;
        return useObservations(station.observations);
    } catch (error) {
        reportRefreshError(error, options);
        return false;
    }
}

/** Show the current reading while the road station history is still loading. */
function publishCurrentRoadReading(observations: WeatherData[]) {
    const receivedTime = observations[0]?.time.getTime();
    const publishedTime = LIVE_OBSERVATIONS.peek()[0]?.time.getTime();

    // Do not replace existing history with the same current reading.
    if (receivedTime !== publishedTime) {
        publish(LIVE_OBSERVATIONS, observations);
    }
}

async function fetchRoadReadings(
    roadsid: string,
    startTime: Date,
    { cacheOnly, signal, forceFetch }: RefreshOptions,
) {
    const { observations, hasHistory } = await fetchRoadObservations(
        roadsid,
        startTime,
        (current) => {
            if (!signal.aborted) {
                publishCurrentRoadReading(current);
            }
        },
        cacheOnly,
        signal,
        forceFetch,
    );
    if (signal.aborted) {
        return false;
    }

    if (hasHistory) {
        return useObservations(observations);
    }

    publish(LIVE_OBSERVATIONS, observations);
    return observations.some(hasValidWindData);
}

async function fetchRoadStationDetails(
    roadsid: string,
    options: RefreshOptions,
) {
    const { cacheOnly, signal, forceFetch } = options;

    try {
        const station = await fetchRoadStationInfo(
            roadsid,
            cacheOnly,
            signal,
            forceFetch,
        );
        if (!station || signal.aborted) {
            return;
        }

        STATION_COORDINATES.value = station.coordinates;
        STATION_NAME.value = station.name;
    } catch (error) {
        reportRefreshError(error, options);
    }
}

/** Resolve to true when the station returned usable wind observations. */
async function fetchRoadStation(
    roadsid: string,
    startTime: Date,
    options: RefreshOptions,
) {
    const [found] = await Promise.all([
        fetchRoadReadings(roadsid, startTime, options),
        fetchRoadStationDetails(roadsid, options),
    ]);
    return found;
}

/** Prefer the FMI station and fall back to the road station. */
async function fetchObservations(options: RefreshOptions) {
    const startTime = new Date();
    startTime.setHours(startTime.getHours() - 12, 0, 0, 0);

    const fmisid = QUERY_PARAMS.value.fmisid;
    if (fmisid && (await fetchFmiStation(fmisid, startTime, options))) {
        return;
    }

    if (options.signal.aborted) {
        return;
    }

    const roadsid = QUERY_PARAMS.value.roadsid;
    if (roadsid && (await fetchRoadStation(roadsid, startTime, options))) {
        return;
    }

    if (options.signal.aborted) {
        return;
    }

    publish(LIVE_OBSERVATIONS, []);
}

async function fetchMetar({ cacheOnly, signal, forceFetch }: RefreshOptions) {
    if (QUERY_PARAMS.value.MANUAL_metar?.trim()) {
        return;
    }

    const icaocode = QUERY_PARAMS.value.icaocode?.trim();
    if (!icaocode) {
        publish(LIVE_METARS, undefined);
        return;
    }

    const metar = await fetchFlykMetar(icaocode, cacheOnly, signal, forceFetch);
    if (signal.aborted) {
        return;
    }

    publish(LIVE_METARS, metar ? parseMetarMessages([metar]) : undefined);
    if (!metar && !cacheOnly) {
        addError(t("error.noMetar", icaocode));
    }
}

const SUMMARY_FORECAST_HOURS = 24;
const DETAILED_FORECAST_HOURS = 48;

async function fetchForecastRange(
    coordinates: string,
    range: number,
    options: RefreshOptions,
) {
    let stale = true;

    const result = await fetchFmiForecasts(coordinates, {
        ...requestOptions(options),
        onCacheStatus: (value) => {
            stale = value;
        },
        range,
    });

    return result && { ...result, stale };
}

async function fetchLongestForecast(
    coordinates: string,
    options: RefreshOptions,
) {
    if (detailedForecastSettingsKey === weatherSettingsKey()) {
        const detailed = await fetchForecastRange(
            coordinates,
            DETAILED_FORECAST_HOURS,
            options,
        );
        if (detailed || options.signal.aborted) {
            return detailed;
        }
    }

    // The ranges are cached separately. When the longer one is unavailable, keep
    // the shorter one: clearing it would close the table the visitor is reading.
    return fetchForecastRange(coordinates, SUMMARY_FORECAST_HOURS, options);
}

async function fetchForecasts(coordinates: string, options: RefreshOptions) {
    const result = await fetchLongestForecast(coordinates, options);
    if (!result || options.signal.aborted) {
        return false;
    }

    FMI_FORECAST_NAME.value = result.forecastName;
    FORECAST_LOCATION_NAME.value = result.locationName;
    if (!result.forecasts.some(hasValidWindData)) {
        return false;
    }

    publish(FORECASTS, result.forecasts);
    FORECAST_SOURCE.value = "FMI";
    publish(STALE_FORECASTS, result.stale);
    return true;
}

function useOpenMeteoSurfaceWeather(data: OpenMeteoWeatherData) {
    const weather = getOpenMeteoSurfaceWeather(data);
    const now = new Date();

    const current = weather.find(
        ({ time }) =>
            time.getTime() <= now.getTime() &&
            now.getTime() < time.getTime() + 60 * 60 * 1000,
    );

    publish(
        OPEN_METEO_CURRENT,
        current ? { ...current, source: "openmeteo" } : undefined,
    );

    const forecastRange = 24;
    const start = new Date(now);
    start.setMinutes(0, 0, 0);
    const end = new Date(now);
    end.setHours(end.getHours() + forecastRange, 0, 0, 0);

    return weather.filter(({ time }) => time >= start && time <= end);
}

/** Mark cached weather as stale and drop data that belongs to old settings. */
function resetForCachedRefresh() {
    publish(STALE_FORECASTS, true);

    const stationKey = JSON.stringify([
        QUERY_PARAMS.value.fmisid,
        QUERY_PARAMS.value.roadsid,
    ]);
    // Keep the current station available while refreshing the same location.
    // Clear it when switching stations so forecasts cannot use the old one.
    if (stationKey !== stationSettingsKey) {
        stationSettingsKey = stationKey;
        STATION_COORDINATES.value = null;
        STATION_NAME.value = undefined;
    }

    FMI_FORECAST_NAME.value = undefined;
}

function clearForecasts() {
    publish(FORECASTS, []);
    FORECAST_SOURCE.value = null;
    FORECAST_LOCATION_NAME.value = null;
}

async function fetchOpenMeteo(
    coordinates: string,
    { cacheOnly, signal, forceFetch }: RefreshOptions,
) {
    let stale = true;

    const data = await fetchHighWinds(
        coordinates,
        cacheOnly,
        (value) => {
            stale = value;
        },
        signal,
        forceFetch,
    );
    if (signal.aborted) {
        return { data: null, stale };
    }

    publish(OM_DATA, data);
    return { data, stale };
}

/** Publish Open-Meteo surface forecasts when FMI has none. */
function publishFallbackForecasts(
    forecasts: WeatherData[],
    coordinates: string,
    stale: boolean,
) {
    if (!forecasts.some(hasValidWindData)) {
        return false;
    }

    publish(FORECASTS, forecasts);
    FORECAST_SOURCE.value = "Open-Meteo";
    FORECAST_LOCATION_NAME.value = coordinates;
    publish(STALE_FORECASTS, stale);
    return true;
}

async function refreshForecasts(coordinates: string, options: RefreshOptions) {
    const [hasFmiForecast, openMeteo] = await Promise.all([
        fetchForecasts(coordinates, options),
        fetchOpenMeteo(coordinates, options),
    ]);

    if (options.signal.aborted) {
        return;
    }

    let hasForecast = hasFmiForecast;
    if (openMeteo.data) {
        const surfaceForecasts = useOpenMeteoSurfaceWeather(openMeteo.data);
        if (!hasFmiForecast) {
            hasForecast = publishFallbackForecasts(
                surfaceForecasts,
                coordinates,
                openMeteo.stale,
            );
        }
    } else {
        publish(OPEN_METEO_CURRENT, undefined);
    }

    if (!hasForecast) {
        publish(STALE_FORECASTS, true);
        clearForecasts();
        if (!options.cacheOnly) {
            addError(t("error.noForecasts"));
        }
    }
}

async function refreshWeather(options: RefreshOptions) {
    if (options.cacheOnly) {
        resetForCachedRefresh();
    }

    await Promise.all([fetchMetar(options), fetchObservations(options)]);
    if (options.signal.aborted) {
        return;
    }

    const coordinates = FORECAST_COORDINATES.value;
    if (!coordinates) {
        publish(OPEN_METEO_CURRENT, undefined);
        clearForecasts();
        if (!options.cacheOnly) {
            addError(t("error.coordinatesMissing"));
        }

        return;
    }

    await refreshForecasts(coordinates, options);
}

// Keep the subscription and refresh identity in sync: local calculation edits should
// neither refetch weather nor cancel a request that is still relevant.
export function weatherSettingsKey() {
    return JSON.stringify(
        Object.fromEntries(
            Object.entries(QUERY_PARAMS.value).filter(
                ([key]) =>
                    !key.startsWith("map_") &&
                    key !== "MANUAL_upper_winds" &&
                    !key.startsWith("MANUAL_ground_") &&
                    key !== "elevation" &&
                    key !== "default_jump_run_direction" &&
                    key !== "default_jump_group_count",
            ),
        ),
    );
}

export function loadDetailedCloudForecast() {
    const key = weatherSettingsKey();
    if (detailedForecastRefresh?.key === key) {
        return detailedForecastRefresh.promise;
    }

    detailedForecastRefresh?.controller.abort();
    detailedForecastSettingsKey = key;
    const controller = new AbortController();

    const refresh: WeatherRefresh = {
        key,
        controller,
        promise: Promise.resolve(),
    };

    detailedForecastRefresh = refresh;

    refresh.promise = (async () => {
        // Let an initial short forecast finish before publishing the longer one.
        await activeRefresh?.promise;
        if (controller.signal.aborted || weatherSettingsKey() !== key) {
            return;
        }

        const coordinates = FORECAST_COORDINATES.value;
        if (coordinates) {
            await fetchForecasts(coordinates, {
                cacheOnly: false,
                signal: controller.signal,
                forceFetch: false,
            });
        }
    })()
        .catch(reportProviderError)
        .finally(() => {
            if (detailedForecastRefresh === refresh) {
                detailedForecastRefresh = undefined;
            }
        });

    return refresh.promise;
}

export function updateWeatherData(forceFetch: boolean = false) {
    const key = weatherSettingsKey();
    if (detailedForecastRefresh && detailedForecastRefresh.key !== key) {
        detailedForecastRefresh.controller.abort();
    }

    if (activeRefresh?.key === key && !forceFetch) {
        return activeRefresh.promise;
    }

    activeRefresh?.controller.abort();
    const controller = new AbortController();
    const { signal } = controller;

    const refresh: WeatherRefresh = {
        key,
        controller,
        promise: Promise.resolve(),
    };

    activeRefresh = refresh;
    const finishErrors = collectWeatherErrors();

    refresh.promise = (async () => {
        if (hydratedSettingsKey !== key) {
            publishedWeather = new WeakMap();
            // Hydrate on startup and setting changes, before network requests.
            await refreshWeather({ cacheOnly: true, signal, forceFetch });
            if (signal.aborted) {
                return;
            }

            hydratedSettingsKey = key;
        }

        await refreshWeather({ cacheOnly: false, signal, forceFetch });
    })().finally(() => {
        finishErrors();
        if (activeRefresh === refresh) {
            activeRefresh = undefined;
        }
    });

    return refresh.promise;
}
