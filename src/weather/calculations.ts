import { getIntlLocale } from "#app/i18n/language.ts";
import type { WeatherData } from "#app/weather/types.ts";

export interface WindRange {
    min: number;
    max: number;
}

/**
 * Calculates the difference between two wind directions considering the circular nature of directions.
 * @param dir1 First wind direction.
 * @param dir2 Second wind direction.
 * @returns The minimum difference between the two directions.
 */
export function calculateDirectionDifference(
    dir1: number,
    dir2: number,
): number {
    const diff = Math.abs(dir1 - dir2);
    return Math.min(diff, 360 - diff);
}

function isNonNegative(value: number | undefined) {
    return typeof value === "number" && Number.isFinite(value) && value >= 0;
}

export function hasValidWindData(obs: WeatherData | undefined) {
    return hasValidAverageWindData(obs) && isNonNegative(obs?.gust);
}

export function hasValidAverageWindData(obs: WeatherData | undefined) {
    if (!obs) {
        return false;
    }

    const validDirection =
        isNonNegative(obs.direction) && Number(obs.direction) <= 360;

    return validDirection && isNonNegative(obs.speed);
}

function isRecentReading(
    observation: WeatherData,
    key: "gust" | "speed" | "direction",
    now: number,
) {
    const age = now - observation.time.getTime();
    if (age < 0 || age > 60 * 60 * 1000) {
        return false;
    }

    const value = observation[key];
    if (!isNonNegative(value)) {
        return false;
    }

    return key !== "direction" || Number(value) <= 360;
}

/** The arc that remains after removing the largest gap between bearings. */
function smallestArc(directions: number[]): WindRange {
    const bearings = directions
        .map((value) => value % 360)
        .sort((a, b) => a - b);

    let largestGap = -1;
    let start = 0;
    for (const [index, bearing] of bearings.entries()) {
        const next = bearings[(index + 1) % bearings.length] ?? 0;
        const wrap = index === bearings.length - 1 ? 360 : 0;

        const gap = next + wrap - bearing;
        if (gap > largestGap) {
            largestGap = gap;
            start = next;
        }
    }

    return { min: start, max: start + 360 - largestGap };
}

/**
 * Unrounded minimum and maximum observed during the last hour.
 * Directions use the smallest arc containing all readings; max may exceed 360°.
 */
export function getHourlyWindRange(
    observations: WeatherData[],
    key: "gust" | "speed" | "direction",
    now: number = Date.now(),
): WindRange | undefined {
    const values = observations.flatMap((observation) => {
        const value = observation[key];
        const usable = isRecentReading(observation, key, now);
        return usable && value !== undefined ? [value] : [];
    });

    if (!values.length) {
        return;
    }

    if (key === "direction") {
        return smallestArc(values);
    }

    return { min: Math.min(...values), max: Math.max(...values) };
}

/**
 * A wind speed with its unit, or a dash when the reading is missing. FMI data
 * marks missing readings with -1.
 */
export function formatWindSpeed(
    speed: number | undefined,
    fractionDigits?: number,
) {
    if (speed === undefined || !isNonNegative(speed)) {
        return "- m/s";
    }

    const value =
        fractionDigits === undefined ? speed : speed.toFixed(fractionDigits);

    return `${value} m/s`;
}

export function knotsToMs(num: number) {
    return num * 0.514444;
}

/**
 * Calculate the cloud base altitude in meters from the surface temperature and dew point temperature.
 * https://en.wikipedia.org/wiki/Lifted_condensation_level
 * @param temp The surface temperature in Celsius.
 * @param dewPoint The dew point temperature in Celsius.
 * @returns The estimated cloud base altitude in meters.
 */
export function getLiftedCondensationLevel(
    temp: number,
    dewPoint: number,
): number {
    const lcl = 125 * (temp - dewPoint);
    // Round to the nearest 100 meters
    return Math.round(lcl / 100) * 100;
}

function toMeters(height: number, unit: string) {
    switch (unit) {
        case "ft":
            return height * 0.3048;
        case "hft":
            return height * 100 * 0.3048;
        case "m":
            return height;
        default:
            return undefined;
    }
}

export function formatCloudBase(
    base: number,
    unit: string,
    {
        approximate = false,
        maximumFractionDigits = 6,
    }: { approximate?: boolean; maximumFractionDigits?: number } = {},
): string {
    const meters = toMeters(base, unit);
    if (meters === undefined) {
        return `${base}${unit}`;
    }

    const reading = approximate ? Math.round(meters / 100) * 100 : meters;

    const formatted = reading.toLocaleString(getIntlLocale(), {
        useGrouping: false,
        maximumFractionDigits,
    });

    return `${approximate ? "≈ " : ""}${formatted} m`;
}

export function getWarningLevel(gust: number): "ok" | "warning" | "danger" {
    if (gust >= 11) {
        return "danger";
    }

    if (gust >= 8) {
        return "warning";
    }

    return "ok";
}
