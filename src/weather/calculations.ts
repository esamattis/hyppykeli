import { getIntlLocale } from "#app/i18n/language.ts";
import type { WeatherData } from "#app/weather/types.ts";

interface WindRange {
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

export function hasValidWindData(obs: WeatherData | undefined) {
    if (!obs) {
        return false;
    }

    return (
        typeof obs.direction === "number" &&
        Number.isFinite(obs.direction) &&
        obs.direction >= 0 &&
        obs.direction <= 360 &&
        typeof obs.gust === "number" &&
        Number.isFinite(obs.gust) &&
        obs.gust >= 0 &&
        typeof obs.speed === "number" &&
        Number.isFinite(obs.speed) &&
        obs.speed >= 0
    );
}

export function hasValidAverageWindData(obs: WeatherData | undefined) {
    if (!obs) {
        return false;
    }

    return (
        typeof obs.direction === "number" &&
        Number.isFinite(obs.direction) &&
        obs.direction >= 0 &&
        obs.direction <= 360 &&
        typeof obs.speed === "number" &&
        Number.isFinite(obs.speed) &&
        obs.speed >= 0
    );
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
        const age = now - observation.time.getTime();
        const value = observation[key];
        if (
            age < 0 ||
            age > 60 * 60 * 1000 ||
            value === undefined ||
            !Number.isFinite(value) ||
            value < 0 ||
            (key === "direction" && value > 360)
        ) {
            return [];
        }
        return [value];
    });

    if (!values.length) return;

    if (key === "direction") {
        const bearings = values
            .map((value) => value % 360)
            .sort((a, b) => a - b);
        let largestGap = -1;
        let start = 0;
        for (const [index, bearing] of bearings.entries()) {
            const next = bearings[(index + 1) % bearings.length] ?? 0;
            const gap =
                next + (index === bearings.length - 1 ? 360 : 0) - bearing;
            if (gap > largestGap) {
                largestGap = gap;
                start = next;
            }
        }
        return { min: start, max: start + 360 - largestGap };
    }

    return { min: Math.min(...values), max: Math.max(...values) };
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

export function formatCloudBase(
    base: number,
    unit: string,
    {
        approximate = false,
        maximumFractionDigits = 6,
    }: { approximate?: boolean; maximumFractionDigits?: number } = {},
): string {
    const meters =
        unit === "ft"
            ? base * 0.3048
            : unit === "hft"
              ? base * 100 * 0.3048
              : unit === "m"
                ? base
                : undefined;
    if (meters === undefined) return `${base}${unit}`;
    const reading = approximate ? Math.round(meters / 100) * 100 : meters;
    return `${approximate ? "≈ " : ""}${reading.toLocaleString(
        getIntlLocale(),
        {
            useGrouping: false,
            maximumFractionDigits,
        },
    )} m`;
}

export function getWarningLevel(gust: number): "ok" | "warning" | "danger" {
    let className: "ok" | "warning" | "danger" = "ok";

    if (gust >= 8) {
        className = "warning";
    }

    if (gust >= 11) {
        className = "danger";
    }

    return className;
}
