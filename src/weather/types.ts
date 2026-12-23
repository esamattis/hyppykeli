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
