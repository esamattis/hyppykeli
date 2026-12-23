export interface OpenMeteoWeatherData {
    latitude: number;
    longitude: number;
    generationtime_ms: number;
    utc_offset_seconds: number;
    timezone: string;
    timezone_abbreviation: string;
    elevation: number;
    hourly_units: OpenMeteoHourlyUnits;
    hourly: OpenMeteoHourlyData;
}

export interface OpenMeteoHourlyUnits {
    time: string;
    wind_speed_10m: string;
    wind_gusts_10m: string;
    windspeed_1000hPa: string;
    windspeed_925hPa: string;
    windspeed_850hPa: string;
    windspeed_700hPa: string;
    windspeed_600hPa: string;
    windspeed_500hPa: string;
    windspeed_400hPa: string;
    winddirection_1000hPa: string;
    winddirection_925hPa: string;
    winddirection_850hPa: string;
    winddirection_700hPa: string;
    winddirection_600hPa: string;
    winddirection_500hPa: string;
    winddirection_400hPa: string;
}

export type OpenMeteoPressureLevel =
    | "1000"
    | "925"
    | "850"
    | "700"
    | "600"
    | "500"
    | "400";

export type OpenMeteoCloudPressureLevel = Exclude<
    OpenMeteoPressureLevel,
    "400" | "500"
>;

export interface OpenMeteoCloudProfile {
    time: Date;
    layers: {
        pressure: OpenMeteoPressureLevel;
        cover: number;
        /** Height above the configured dropzone, in metres. */
        height: number;
    }[];
}

export type OpenMeteoCloudHourlyData = {
    [
        Field in
            | `cloud_cover_${OpenMeteoCloudPressureLevel}hPa`
            | `geopotential_height_${OpenMeteoPressureLevel}hPa`
    ]: (number | null)[];
};

export interface OpenMeteoHourlyData extends OpenMeteoCloudHourlyData {
    time: string[];
    windspeed_1000hPa: number[];
    windspeed_925hPa: number[];
    windspeed_850hPa: number[];
    windspeed_700hPa: number[];
    windspeed_600hPa: number[];
    windspeed_500hPa: number[];
    windspeed_400hPa: number[];
    winddirection_1000hPa: number[];
    winddirection_925hPa: number[];
    winddirection_850hPa: number[];
    winddirection_700hPa: number[];
    winddirection_600hPa: number[];
    winddirection_500hPa: number[];
    winddirection_400hPa: number[];
    wind_speed_10m: (number | null)[];
    wind_gusts_10m: (number | null)[];
    wind_direction_10m: (number | null)[];
    temperature_2m: (number | null)[];
    dew_point_2m: (number | null)[];
    precipitation_probability: (number | null)[];
    cloud_cover_low: (number | null)[];
    cloud_cover_mid: (number | null)[];
}

export interface WeatherData {
    source: "metar" | "fmi" | "roads" | "openmeteo" | "forecast" | "mock";
    gust?: number;
    speed?: number;
    direction?: number;
    temperature?: number;
    dewPoint?: number;
    rain?: number;
    lowCloudCover?: number;
    middleCloudCover?: number;
    middleOnlyCloudCover?: number;
    highCloudCover?: number;
    totalCloudCover?: number;
    time: Date;
}

export interface CloudLayer {
    metarCode?: string;
    cumulonimbus?: boolean;
    base: number;
    amount: string;
    unit: string;
    href?: string;
}

export type MetarPhenomenon =
    | "thunderstorm"
    | "freezing"
    | "rain"
    | "snow"
    | "hail"
    | "icePellets"
    | "fog"
    | "mist";

export interface MetarData {
    clouds: CloudLayer[];
    phenomena: MetarPhenomenon[];
    temperature: number;
    dewpoint?: number;
    wind: {
        direction: number | "VRB";
        gust: number | undefined;
        speed: number;
        unit: string;
    };
    metar: string;
    cbWithoutLayer: boolean;
    time: Date;
    elevation?: number;
}
