import { openMeteoCache } from "#app/weather/providers/cachePolicies.ts";
import { fetchCached } from "#app/shared/fetchCached.ts";
import { WIND_LEVELS } from "#app/weather/windLevels.ts";
import { isNullish } from "#app/shared/values.ts";
import type {
    OpenMeteoCloudPressureLevel,
    WeatherData,
    OpenMeteoCloudProfile,
    OpenMeteoWeatherData,
    OpenMeteoPressureLevel,
} from "#app/weather/types.ts";
import type { CachedFetchOptions } from "#app/shared/fetchCached.ts";

export const PRESSURE_LEVELS_RAW: Array<{
    pressure: string;
    key: `windspeed_${OpenMeteoPressureLevel}hPa`;
    directionKey: `winddirection_${OpenMeteoPressureLevel}hPa`;
}> = WIND_LEVELS.map(({ level }) => ({
    pressure: `${level} hPa`,
    key: `windspeed_${level}hPa`,
    directionKey: `winddirection_${level}hPa`,
}));

const CLOUD_PRESSURE_LEVELS: OpenMeteoCloudPressureLevel[] = [
    "1000",
    "925",
    "850",
    "700",
    "600",
];
const CLOUD_FIELDS = CLOUD_PRESSURE_LEVELS.map(
    (level) => `cloud_cover_${level}hPa`,
);
const HEIGHT_FIELDS = WIND_LEVELS.map(
    ({ level }) => `geopotential_height_${level}hPa`,
);

const SURFACE_FIELDS = [
    "wind_speed_10m",
    "wind_gusts_10m",
    "wind_direction_10m",
    "temperature_2m",
    "dew_point_2m",
    "precipitation_probability",
    "cloud_cover_low",
    "cloud_cover_mid",
];

// The API, cached forecasts, map calculations and tables all use m/s.
const WIND_SPEED_FIELDS = [
    ...PRESSURE_LEVELS_RAW.map(({ key }) => key),
    "wind_speed_10m",
    "wind_gusts_10m",
];

/** Open-Meteo returns offset-free timestamps in the response's timezone. */
export function forecastTime(time: string, offset: number) {
    return new Date(new Date(`${time}Z`).getTime() - offset * 1000);
}

/** Validate the forecast fields used by the map and upper-wind tables. */
function isWindForecast(data: unknown): data is OpenMeteoWeatherData {
    if (
        !data ||
        typeof data !== "object" ||
        ("error" in data && data.error) ||
        !("utc_offset_seconds" in data) ||
        typeof data.utc_offset_seconds !== "number" ||
        !Number.isFinite(data.utc_offset_seconds) ||
        !("hourly_units" in data) ||
        !data.hourly_units ||
        typeof data.hourly_units !== "object" ||
        !("hourly" in data) ||
        !data.hourly ||
        typeof data.hourly !== "object"
    ) {
        return false;
    }
    const units = data.hourly_units as Record<string, unknown>;
    // Reject old or unexpected units instead of silently changing wind strength.
    if (!WIND_SPEED_FIELDS.every((field) => units[field] === "m/s"))
        return false;
    const hourly = data.hourly as Record<string, unknown>;
    const times = hourly.time;
    if (
        !Array.isArray(times) ||
        !times.every(
            (time) =>
                typeof time === "string" && Number.isFinite(Date.parse(time)),
        )
    ) {
        return false;
    }
    return [
        ...PRESSURE_LEVELS_RAW.flatMap(({ key, directionKey }) => [
            key,
            directionKey,
        ]),
        ...SURFACE_FIELDS,
        ...CLOUD_FIELDS,
        ...HEIGHT_FIELDS,
    ].every((field) => {
        const values = hourly[field];
        return (
            Array.isArray(values) &&
            values.length === times.length &&
            values.every(
                (value) =>
                    value === null ||
                    (typeof value === "number" && Number.isFinite(value)),
            )
        );
    });
}

async function fetchDataWithCoordinates(
    coordinates: string,
    cacheOnly: boolean,
    onCacheStatus: ((stale: boolean) => void) | undefined,
    signal: AbortSignal | undefined,
    forceFetch: boolean = false,
): Promise<OpenMeteoWeatherData | null> {
    const [latitudeText = "", longitudeText = ""] = coordinates.split(",");
    const latitude = Number(latitudeText);
    const longitude = Number(longitudeText);
    const hourly = [
        ...PRESSURE_LEVELS_RAW.flatMap(({ key, directionKey }) => [
            key,
            directionKey,
        ]),
        ...SURFACE_FIELDS,
        ...CLOUD_FIELDS,
        ...HEIGHT_FIELDS,
    ].join(",");
    const params = new URLSearchParams({
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        hourly,
        past_hours: "1",
        forecast_hours: "48",
        timezone: "auto",
        wind_speed_unit: "ms",
    });

    try {
        const options: CachedFetchOptions<OpenMeteoWeatherData> = {
            format: "json",
            cacheOnly,
            signal,
            forceFetch,
            validate: isWindForecast,
            cache: openMeteoCache(latitude, longitude),
        };
        const result = await fetchCached(
            `https://api.open-meteo.com/v1/forecast?${params}`,
            options,
        );
        onCacheStatus?.(result?.stale ?? true);
        return result?.data ?? null;
    } catch (error) {
        console.warn("Open-Meteo wind forecast unavailable", error);
        return null;
    }
}

export async function fetchHighWinds(
    coordinates: string,
    cacheOnly: boolean = false,
    onCacheStatus?: (stale: boolean) => void,
    signal?: AbortSignal,
    forceFetch: boolean = false,
) {
    return fetchDataWithCoordinates(
        coordinates,
        cacheOnly,
        onCacheStatus,
        signal,
        forceFetch,
    );
}

/**
 * Read a cloud sample above both model terrain and the dropzone.
 * Keep the cached API heights above sea level; returned heights are above DZ.
 * @param elevation Dropzone elevation above sea level, in metres.
 */
export function getOpenMeteoCloudLayer(
    data: OpenMeteoWeatherData | null,
    index: number | undefined,
    pressure: OpenMeteoCloudPressureLevel,
    elevation: number,
): OpenMeteoCloudProfile["layers"][number] | null {
    if (!data || isNullish(index)) return null;
    const cover = data.hourly[`cloud_cover_${pressure}hPa`]?.[index];
    const height = data.hourly[`geopotential_height_${pressure}hPa`]?.[index];
    if (
        isNullish(cover) ||
        isNullish(height) ||
        !Number.isFinite(cover) ||
        !Number.isFinite(height) ||
        cover < 0 ||
        cover > 100 ||
        height < Math.max(0, data.elevation ?? 0, elevation)
    )
        return null;
    return { pressure, cover, height: height - elevation };
}

/**
 * Return the current forecast hour, with pressure-level heights above the DZ.
 * @param elevation Dropzone elevation above sea level, in metres.
 */
export function getOpenMeteoCloudProfile(
    data: OpenMeteoWeatherData | null,
    elevation: number = 0,
    now: Date = new Date(),
): OpenMeteoCloudProfile | null {
    if (!data) return null;
    const index = data.hourly.time.findIndex((time) => {
        const age =
            now.getTime() -
            forecastTime(time, data.utc_offset_seconds).getTime();
        return age >= 0 && age < 60 * 60 * 1000;
    });
    if (index < 0) return null;
    const layers = CLOUD_PRESSURE_LEVELS.flatMap((pressure) => {
        const layer = getOpenMeteoCloudLayer(data, index, pressure, elevation);
        return layer ? [layer] : [];
    }).toSorted((a, b) => b.height - a.height);
    return layers.length
        ? {
              time: forecastTime(
                  data.hourly.time[index] ?? "",
                  data.utc_offset_seconds,
              ),
              layers,
          }
        : null;
}

export function getOpenMeteoSurfaceWeather(
    data: OpenMeteoWeatherData,
): WeatherData[] {
    return data.hourly.time.map((time, index) => ({
        source: "forecast" as const,
        time: forecastTime(time, data.utc_offset_seconds),
        speed: data.hourly.wind_speed_10m[index] ?? undefined,
        gust: data.hourly.wind_gusts_10m[index] ?? undefined,
        direction: data.hourly.wind_direction_10m[index] ?? undefined,
        temperature: data.hourly.temperature_2m[index] ?? undefined,
        dewPoint: data.hourly.dew_point_2m[index] ?? undefined,
        rain: data.hourly.precipitation_probability[index] ?? undefined,
        lowCloudCover: data.hourly.cloud_cover_low[index] ?? undefined,
        middleCloudCover: data.hourly.cloud_cover_mid[index] ?? undefined,
    }));
}
