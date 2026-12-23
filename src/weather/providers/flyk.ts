import { CACHE_POLICIES } from "#app/weather/providers/cachePolicies.ts";
import { fetchJSON } from "#app/shared/fetchJSON.ts";

interface FlykMetar {
    type: string;
    features: FlykMetarFeature[];
}

interface FlykMetarFeature {
    type: string;
    geometry: FlykMetarGeometry;
    properties: FlykMetarProperties;
}

interface FlykMetarGeometry {
    type: string;
    coordinates: number[];
}

interface FlykMetarProperties {
    text: string;
    code: string;
    day: number;
    date: string;
    time: string;
    auto: boolean;
    wind: number;
    windDirection: number;
    visibility: string;
    temp: number;
    dewpoint: number;
    pressure: number;
    humidity: number;
    cavok: boolean;
    cloudiness: string;
    cloudbase: number;
    cloudbaseMeters: number;
    higherClouds: any[];
    ceiling: {
        code: string;
        feet_agl: number;
        meters_agl: number;
    };
    lat: number;
    lng: number;
    parsed: string;
    name: string;
    textOffset: number[];
    iconImage: string;
}

/**
 * Fetches METAR data from the Flyk API for a given ICAO code.
 * @param icaocode The ICAO code of the airport.
 */
export async function fetchFlykMetar(
    icaocode: string,
    cacheOnly: boolean = false,
    signal?: AbortSignal,
    forceFetch: boolean = false,
) {
    const data: FlykMetar | undefined = await fetchJSON(
        "https://flyk.com/api/metars.geojson",
        {
            cacheOnly,
            signal,
            forceFetch,
            validate: (data) => Array.isArray(data?.features),
            cache: CACHE_POLICIES.metar,
        },
    );
    if (!data) return;
    const re = new RegExp(`^(METAR|SPECI) ${icaocode} `);
    const features = data.features.find((f) => {
        return re.test(f.properties.text);
    });
    return features?.properties.text;
}
