import { z } from "zod/mini";
import { openMeteoCache } from "#app/weather/providers/cachePolicies.ts";
import { fetchCached } from "#app/shared/fetchCached.ts";
import { isNullish } from "#app/shared/values.ts";
import type {
    OpenMeteoCloudPressureLevel,
    WeatherData,
    OpenMeteoCloudProfile,
} from "#app/weather/types.ts";

const CLOUD_PRESSURE_LEVELS: OpenMeteoCloudPressureLevel[] = [
    "1000",
    "925",
    "850",
    "700",
    "600",
];

/** Open-Meteo returns offset-free timestamps in the response's timezone. */
export function forecastTime(time: string, offset: number) {
    return new Date(new Date(`${time}Z`).getTime() - offset * 1000);
}

// The API, cached forecasts, map calculations and tables all use m/s.
// Reject old or unexpected units instead of silently changing wind strength.
const windSpeedUnit = z.literal("m/s");

const hourlyUnitsSchema = z.looseObject({
    windspeed_400hPa: windSpeedUnit,
    windspeed_500hPa: windSpeedUnit,
    windspeed_600hPa: windSpeedUnit,
    windspeed_700hPa: windSpeedUnit,
    windspeed_850hPa: windSpeedUnit,
    windspeed_925hPa: windSpeedUnit,
    windspeed_1000hPa: windSpeedUnit,
    wind_speed_10m: windSpeedUnit,
    wind_gusts_10m: windSpeedUnit,
});

const hourlySeries = z.array(z.nullable(z.number()));

const hourlyFieldsSchema = z.looseObject({
    windspeed_400hPa: hourlySeries,
    winddirection_400hPa: hourlySeries,
    windspeed_500hPa: hourlySeries,
    winddirection_500hPa: hourlySeries,
    windspeed_600hPa: hourlySeries,
    winddirection_600hPa: hourlySeries,
    windspeed_700hPa: hourlySeries,
    winddirection_700hPa: hourlySeries,
    windspeed_850hPa: hourlySeries,
    winddirection_850hPa: hourlySeries,
    windspeed_925hPa: hourlySeries,
    winddirection_925hPa: hourlySeries,
    windspeed_1000hPa: hourlySeries,
    winddirection_1000hPa: hourlySeries,
    wind_speed_10m: hourlySeries,
    wind_gusts_10m: hourlySeries,
    wind_direction_10m: hourlySeries,
    temperature_2m: hourlySeries,
    dew_point_2m: hourlySeries,
    precipitation_probability: hourlySeries,
    cloud_cover_low: hourlySeries,
    cloud_cover_mid: hourlySeries,
    cloud_cover_1000hPa: hourlySeries,
    cloud_cover_925hPa: hourlySeries,
    cloud_cover_850hPa: hourlySeries,
    cloud_cover_700hPa: hourlySeries,
    cloud_cover_600hPa: hourlySeries,
    geopotential_height_400hPa: hourlySeries,
    geopotential_height_500hPa: hourlySeries,
    geopotential_height_600hPa: hourlySeries,
    geopotential_height_700hPa: hourlySeries,
    geopotential_height_850hPa: hourlySeries,
    geopotential_height_925hPa: hourlySeries,
    geopotential_height_1000hPa: hourlySeries,
    time: z.array(
        z.string().check(z.refine((time) => Number.isFinite(Date.parse(time)))),
    ),
});

/** The hourly series to request and validate. */
const HOURLY_FIELDS = z
    .keyof(hourlyFieldsSchema)
    .options.filter((field) => field !== "time");

const hourlySchema = hourlyFieldsSchema.check(
    z.refine((hourly) =>
        HOURLY_FIELDS.every(
            (field) => hourly[field].length === hourly.time.length,
        ),
    ),
);

/** Validate the forecast fields used by the map and upper-wind tables. */
const windForecastSchema = z.looseObject({
    error: z.optional(z.unknown().check(z.refine((error) => !error))),
    utc_offset_seconds: z.number(),
    /** Model terrain height in metres above sea level; not validated. */
    elevation: z.optional(z.unknown()),
    hourly_units: hourlyUnitsSchema,
    hourly: hourlySchema,
});

export type OpenMeteoWeatherData = z.infer<typeof windForecastSchema>;

export type OpenMeteoHourlyData = OpenMeteoWeatherData["hourly"];

/** Forecast model terrain above sea level in metres, or zero when not given. */
export function getModelTerrainElevation(data: OpenMeteoWeatherData | null) {
    return Number(data?.elevation ?? 0);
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

    const params = new URLSearchParams({
        latitude: latitude.toString(),
        longitude: longitude.toString(),
        hourly: HOURLY_FIELDS.join(","),
        past_hours: "1",
        forecast_hours: "48",
        timezone: "auto",
        wind_speed_unit: "ms",
    });

    try {
        const result = await fetchCached(
            `https://api.open-meteo.com/v1/forecast?${params}`,
            {
                format: "json",
                cacheOnly,
                signal,
                forceFetch,
                cache: {
                    ...openMeteoCache(latitude, longitude),
                    schema: windForecastSchema,
                },
            },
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
    if (!data || isNullish(index)) {
        return null;
    }

    const cover = data.hourly[`cloud_cover_${pressure}hPa`]?.[index];
    const height = data.hourly[`geopotential_height_${pressure}hPa`]?.[index];
    if (
        isNullish(cover) ||
        isNullish(height) ||
        !Number.isFinite(cover) ||
        !Number.isFinite(height) ||
        cover < 0 ||
        cover > 100 ||
        height < Math.max(0, getModelTerrainElevation(data), elevation)
    ) {
        return null;
    }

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
    if (!data) {
        return null;
    }

    const index = data.hourly.time.findIndex((time) => {
        const age =
            now.getTime() -
            forecastTime(time, data.utc_offset_seconds).getTime();

        return age >= 0 && age < 60 * 60 * 1000;
    });
    if (index < 0) {
        return null;
    }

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
