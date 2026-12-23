import { getFreefallDrift, getWindLevelsInRange } from "#app/map/freefall.ts";
import { getJumpRunExitHeight } from "#app/map/mapState.ts";
import {
    interpolateWind,
    toWindReading,
    toWindVector,
} from "#app/map/windVector.ts";
import { MANUAL_UPPER_WINDS } from "#app/manual/overrides.ts";
import { DROPZONE_ELEVATION } from "#app/state/query.ts";
import {
    formatExactAltitude,
    formatForecastAltitude,
} from "#app/weather/altitudes.ts";
import { t } from "#app/i18n/index.ts";
import {
    forecastTime,
    getModelTerrainElevation,
} from "#app/weather/providers/openMeteo.ts";
import type { OpenMeteoWeatherData } from "#app/weather/providers/openMeteo.ts";
import {
    OBSERVATIONS,
    METAR_OBSERVATION,
    OPEN_METEO_CURRENT,
    OM_DATA,
} from "#app/weather/state.ts";
import { hasValidAverageWindData } from "#app/weather/calculations.ts";

import { WIND_LEVELS } from "#app/weather/windLevels.ts";
import type {
    OpenMeteoPressureLevel,
    WeatherData,
} from "#app/weather/types.ts";
import type { ManualUpperWindInput } from "#app/manual/overrides.ts";
import type {
    MapAltitudeWindLevel,
    MapWindLevel,
    SelectableMapWindLevel,
} from "#app/map/types.ts";

const HOUR_MS = 60 * 60 * 1000;
const MAX_GROUND_WIND_AGE_MS = HOUR_MS;

/**
 * Forecast winds change in steps this long. Every change moves the automatic
 * jump run and fits the map to it, so do not follow the clock more closely.
 */
const FORECAST_STEP_MS = 10 * 60 * 1000;

export function getMapWindData(
    now: number = Date.now(),
    useManual: boolean = true,
) {
    const data = OM_DATA.value;
    const { index, fraction } = findForecastTime(data, now);
    const time = index >= 0 ? data?.hourly.time[index] : undefined;
    const ground = selectGroundWind(now);
    const overrides = useManual ? MANUAL_UPPER_WINDS.value : undefined;

    const forecast: HourlyForecast = {
        data,
        index,
        fraction,
        elevation: DROPZONE_ELEVATION.value,
    };

    const levels = WIND_LEVELS.map(({ level }, row) =>
        readPressureLevel(level, overrides?.[row], forecast),
    );
    const upperWindInputs = levels.map((level) => level.input);
    const altitudeWinds = levels.flatMap((level) => level.wind ?? []);
    const customHeights = overrides?.some((wind) => wind.height);
    if (customHeights) {
        altitudeWinds.sort((a, b) => b.height - a.height);
    }

    // Missing heights cannot be replaced with nominal heights or silently skipped.
    const hasHeights = hasDescendingHeights(altitudeWinds);
    const freefallWinds = hasHeights ? altitudeWinds : [];
    const exitHeight = getJumpRunExitHeight();
    const averageWind = averageFreeFallWind(freefallWinds, exitHeight);

    const groundLevel: MapWindLevel = {
        label: t("map.ground"),
        speed: ground?.speed ?? null,
        direction: ground?.direction ?? null,
    };

    const winds: SelectableMapWindLevel[] = [
        averageWind,
        ...altitudeWinds,
        { id: "ground", ...groundLevel },
    ];

    const canopyWinds = hasHeights
        ? [...freefallWinds, { height: 0, ...groundLevel }]
        : [];

    return {
        data,
        time,
        upperWindInputs,
        winds,
        averageWind,
        ground,
        freefallWinds,
        canopyWinds,
    };
}

/**
 * The forecast hour containing the given time, or index -1, and how far the
 * time is towards the next hour, from 0 to 1.
 */
function findForecastTime(data: OpenMeteoWeatherData | null, now: number) {
    for (const [index, time] of (data?.hourly.time ?? []).entries()) {
        const start = forecastTime(time, data?.utc_offset_seconds ?? 0);
        const elapsed = now - start.getTime();
        if (elapsed >= 0 && elapsed < HOUR_MS) {
            const steps = Math.floor(elapsed / FORECAST_STEP_MS);
            return { index, fraction: (steps * FORECAST_STEP_MS) / HOUR_MS };
        }
    }

    return { index: -1, fraction: 0 };
}

function isUsableGroundWind(weather: WeatherData | undefined, now: number) {
    if (!weather || !Number.isFinite(weather.time.getTime())) {
        return false;
    }

    const age = now - weather.time.getTime();
    // The map clock ticks once per minute; new observations may be newer.
    const isCurrent = age >= -60_000 && age <= MAX_GROUND_WIND_AGE_MS;
    return (
        isCurrent && (hasValidAverageWindData(weather) || weather.speed === 0)
    );
}

/** The latest station observation, falling back to METAR and Open-Meteo. */
function selectGroundWind(now: number) {
    const isUsable = (weather: WeatherData | undefined) =>
        isUsableGroundWind(weather, now);

    const observation = OBSERVATIONS.value
        .filter(
            (obs) =>
                obs.source === "fmi" ||
                obs.source === "roads" ||
                obs.source === "mock",
        )
        .filter(isUsable)
        .reduce<WeatherData | undefined>(
            (latest, obs) => (!latest || obs.time > latest.time ? obs : latest),
            undefined,
        );

    return [
        observation,
        METAR_OBSERVATION.value,
        OPEN_METEO_CURRENT.value,
    ].find(isUsable);
}

interface HourlyForecast {
    data: OpenMeteoWeatherData | null;
    index: number;
    /** Position between this hour and the next one, from 0 to 1. */
    fraction: number;
    elevation: number;
}

interface ForecastLevel {
    altitude: number | null;
    speed: number | null;
    direction: number | null;
}

/** A pressure level at one forecast hour; altitude is above sea level. */
function readForecastHour(
    data: OpenMeteoWeatherData | null,
    level: OpenMeteoPressureLevel,
    index: number,
): ForecastLevel {
    const hourly = data?.hourly;

    return {
        altitude: hourly?.[`geopotential_height_${level}hPa`]?.[index] ?? null,
        speed: hourly?.[`windspeed_${level}hPa`]?.[index] ?? null,
        direction: hourly?.[`winddirection_${level}hPa`]?.[index] ?? null,
    };
}

/**
 * A pressure level interpolated between two forecast hours. Values missing
 * from the next hour stay as they are in the current one.
 */
function readForecastLevel(
    level: OpenMeteoPressureLevel,
    { data, index, fraction }: HourlyForecast,
): ForecastLevel {
    const current = readForecastHour(data, level, index);
    if (fraction === 0) {
        return current;
    }

    const next = readForecastHour(data, level, index + 1);

    return {
        altitude: interpolateAltitude(
            current.altitude,
            next.altitude,
            fraction,
        ),
        ...interpolateReading(current, next, fraction),
    };
}

function interpolateAltitude(
    current: number | null,
    next: number | null,
    fraction: number,
) {
    if (current === null || next === null) {
        return current;
    }

    return roundTo(current + fraction * (next - current), 1);
}

function interpolateReading(
    current: ForecastLevel,
    next: ForecastLevel,
    fraction: number,
) {
    const from = toWindVector(current);
    const to = toWindVector(next);
    if (!from || !to) {
        return { speed: current.speed, direction: current.direction };
    }

    const { speed, direction } = toWindReading(
        interpolateWind(from, to, fraction),
    );

    return {
        speed: roundTo(speed, 2),
        direction: direction === null ? null : roundTo(direction, 1) % 360,
    };
}

/** Finer than the forecast itself; keeps shared manual winds short. */
function roundTo(value: number, decimals: number) {
    return Number(value.toFixed(decimals));
}

/**
 * One pressure level: the values for the manual editor, and the wind for the
 * map unless the level is below the ground.
 */
function readPressureLevel(
    level: OpenMeteoPressureLevel,
    override: ManualUpperWindInput | undefined,
    forecast: HourlyForecast,
): { input: ManualUpperWindInput; wind?: MapAltitudeWindLevel } {
    const { data, elevation } = forecast;
    const enteredHeight = override?.height;
    const forecastLevel = readForecastLevel(level, forecast);
    const forecastAltitude = forecastLevel.altitude;

    const height = levelHeight(enteredHeight, forecastAltitude, elevation);
    const speed = levelValue(override?.speed, forecastLevel.speed);
    const direction = levelValue(override?.direction, forecastLevel.direction);

    const terrain = Math.max(elevation, getModelTerrainElevation(data));
    const belowTerrain = !enteredHeight && (forecastAltitude ?? 0) < terrain;

    const belowGround =
        Number.isFinite(height) && (height <= 0 || belowTerrain);

    // Show below-DZ heights, but do not capture a pressure surface that
    // is above the DZ yet buried below the forecast model's terrain.
    const unavailable = belowGround && height > 0;

    const input: ManualUpperWindInput = {
        pressure: level,
        height:
            Number.isFinite(height) && !unavailable ? height.toString() : "",
        speed: !unavailable ? (speed?.toString() ?? "") : "",
        direction: !unavailable ? (direction?.toString() ?? "") : "",
    };
    // Never use a pressure surface at/below the DZ or below model terrain.
    if (belowGround) {
        return { input };
    }

    const wind: MapAltitudeWindLevel = {
        id: level,
        height,
        ...describeAltitude(level, height, Boolean(enteredHeight)),
        speed,
        direction,
    };

    return { input, wind };
}

/** Metres above the dropzone, or NaN when unknown. */
function levelHeight(
    enteredHeight: string | undefined,
    forecastAltitude: number | null,
    elevation: number,
) {
    if (enteredHeight) {
        return Number(enteredHeight);
    }

    return forecastAltitude === null ? NaN : forecastAltitude - elevation;
}

/** A manually entered value, or else the forecast value. */
function levelValue(entered: string | undefined, forecast: number | null) {
    return entered ? Number(entered) : forecast;
}

function describeAltitude(
    level: OpenMeteoPressureLevel,
    height: number,
    isExact: boolean,
) {
    if (!Number.isFinite(height)) {
        return { label: `${level} hPa`, altitudeTooltip: undefined };
    }

    const label = isExact
        ? formatExactAltitude(height)
        : `≈ ${formatForecastAltitude(height)}`;

    return {
        label,
        altitudeTooltip: `${level} hPa · ${formatExactAltitude(height)} ${t("map.aboveGround")}`,
    };
}

function hasDescendingHeights(winds: MapAltitudeWindLevel[]) {
    return winds.every(
        (wind, i) =>
            Number.isFinite(wind.height) &&
            (i === 0 || wind.height < (winds[i - 1]?.height ?? 0)),
    );
}

function averageFreeFallWind(
    winds: MapAltitudeWindLevel[],
    exitHeight: number,
): SelectableMapWindLevel {
    const bottom = 1000;

    const usedHeights = new Set(
        getWindLevelsInRange(winds, bottom, exitHeight).map(
            (wind) => wind.height,
        ),
    );

    const pressureLevels = winds
        .filter((wind) => usedHeights.has(wind.height))
        .map((wind) => `${wind.id} hPa · ${formatExactAltitude(wind.height)}`);

    return {
        id: "average",
        label: `≈ ${exitHeight}-${bottom} m`,
        altitudeTooltip: [
            `${formatExactAltitude(exitHeight)}–${formatExactAltitude(bottom)} ${t("map.aboveGround")}`,
            ...pressureLevels,
        ].join("\n"),
        ...averageWindBetween(winds, exitHeight, bottom),
    };
}

function averageWindBetween(
    winds: MapAltitudeWindLevel[],
    top: number,
    bottom: number,
) {
    // Constant descent speed makes drift / elapsed time the height-weighted
    // wind vector over precisely the selected altitude range.
    const descentSpeed = 50;
    const drift = getFreefallDrift(winds, top, descentSpeed * 3.6, bottom)?.at(
        -1,
    );
    if (!drift) {
        return { speed: null, direction: null };
    }

    const seconds = (top - bottom) / descentSpeed;
    return toWindReading({
        east: drift.east / seconds,
        north: drift.north / seconds,
    });
}
