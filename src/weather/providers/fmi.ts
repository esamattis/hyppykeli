import {
    fmiForecastCache,
    fmiObservationCache,
} from "#app/weather/providers/cachePolicies.ts";
import { fetchCached } from "#app/shared/fetchCached.ts";
import { t } from "#app/i18n/index.ts";
import type { WeatherData } from "#app/weather/types.ts";
import type {
    ResponseCachePolicy,
    CachedFetchResult,
} from "#app/shared/fetchCached.ts";

/**
 * FMI stored query names
 */
type StoredQuery =
    | "fmi::avi::observations::iwxxm"
    | "fmi::observations::weather::timevaluepair"
    | "fmi::forecast::edited::weather::scandinavia::point::timevaluepair";

interface FmiRequestOptions {
    forceFetch?: boolean;
    signal?: AbortSignal;
    cacheOnly?: boolean;
    onCacheStatus?: (stale: boolean) => void;
    onLoading: (delta: number) => void;
}

interface FmiForecastOptions extends FmiRequestOptions {
    range: number;
}

interface FmiObservationOptions extends FmiRequestOptions {
    startTime: Date;
}

/**
 * Makes a request to the FMI API with the given options.
 * @param storedQuery The stored query ID for the request.
 * @param params The parameters for the request.
 * @returns The parsed XML document from the response.
 * @throws Will throw an error if the request fails.
 */
export async function fmiRequest(
    storedQuery: StoredQuery,
    params: object,
    options: FmiRequestOptions & { cache: ResponseCachePolicy<string> },
): Promise<Document | undefined | "error"> {
    const url = new URL(`https://opendata.fmi.fi/wfs?request=getFeature`);
    url.searchParams.set("storedquery_id", storedQuery);
    for (const [k, v] of Object.entries(params)) {
        url.searchParams.set(k, v);
    }

    try {
        const result: CachedFetchResult<string> | undefined = await fetchCached(
            url.toString(),
            {
                format: "text",
                onLoading: options.onLoading,
                signal: options.signal,
                cacheOnly: options.cacheOnly,
                forceFetch: options.forceFetch,
                validate: (text) => {
                    const doc = new DOMParser().parseFromString(
                        text,
                        "application/xml",
                    );
                    return (
                        !doc.querySelector("parsererror") &&
                        doc.getElementsByTagNameNS("*", "ExceptionReport")
                            .length === 0 &&
                        doc.getElementsByTagNameNS("*", "MeasurementTimeseries")
                            .length > 0
                    );
                },
                cache: options.cache,
            },
        );
        const text = result?.data;
        options.onCacheStatus?.(result?.stale ?? true);
        if (text === undefined) return;
        const data = new DOMParser().parseFromString(text, "application/xml");

        return data;
    } catch (error) {
        console.warn("FMI request failed", error);
        return "error";
    }
}

function xpath(doc: Document, path: string): Element | null {
    const node = doc.evaluate(
        path,
        doc,
        function (prefix) {
            switch (prefix) {
                case "wml2":
                    return "http://www.opengis.net/waterml/2.0";
                case "gml":
                    return "http://www.opengis.net/gml/3.2";
                default:
                    return null;
            }
        },
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null,
    ).singleNodeValue;

    if (node instanceof Element) {
        return node;
    }

    return null;
}

function pointsToTimeSeries(node: Element, fallback: number) {
    return Array.from(node.querySelectorAll("point")).map((point) => {
        const value = Number(point.querySelector("value")?.innerHTML);
        return {
            value: isNaN(value) ? fallback : value,
            time: new Date(
                point.querySelector("time")?.innerHTML ?? new Date(),
            ),
        };
    });
}

function parseTimeSeries(doc: Document, id: string, fallback: number) {
    const node = xpath(doc, `//wml2:MeasurementTimeseries[@gml:id="${id}"]`);
    if (!node) {
        return [];
    }

    return pointsToTimeSeries(node, fallback);
}

export async function fetchFmiForecasts(
    coordinates: string,
    options: FmiForecastOptions,
) {
    const forecastRange = Math.max(12, options.range);

    const forecastStartTime = new Date();
    forecastStartTime.setMinutes(0, 0, 0);
    const forecastEndTime = new Date();
    forecastEndTime.setHours(
        forecastEndTime.getHours() + forecastRange,
        0,
        0,
        0,
    );

    const forecastXml = await fmiRequest(
        // "fmi::forecast::hirlam::surface::point::timevaluepair",
        // "ecmwf::forecast::surface::point::simple",
        // "ecmwf::forecast::surface::point::timevaluepair",
        "fmi::forecast::edited::weather::scandinavia::point::timevaluepair",
        {
            starttime: forecastStartTime.toISOString(),
            endtime: forecastEndTime.toISOString(),

            timestep: 10,
            // parameters: FORECAST_PAREMETERS.join(","),
            // parameters: "WindGust",
            // TotalCloudCover, LowCloudCover, MediumCloudCover,
            // HighCloudCover, MiddleAndLowCloudCover
            parameters: [
                "HourlyMaximumGust",
                "WindDirection",
                "WindSpeedMS",
                "TotalCloudCover",
                "LowCloudCover",
                "MediumCloudCover",
                "HighCloudCover",
                "MiddleAndLowCloudCover",
                "Temperature",
                "DewPoint",
                "PoP", // precipitation probability
            ].join(","),
            // place: "Utti",
            latlon: coordinates,
        },
        {
            ...options,
            cache: fmiForecastCache(
                coordinates,
                forecastRange,
                forecastStartTime,
            ),
        },
    );

    if (forecastXml === "error") {
        return false;
    }

    if (!forecastXml) {
        return false;
    }

    // const allFeatures = Array.from(
    //     forecastXml.querySelectorAll("SF_SpatialSamplingFeature"),
    // ).map((el) => el.getAttribute("gml:id"));
    // console.log(allFeatures);

    const gustForecasts = parseTimeSeries(
        forecastXml,
        "mts-1-1-HourlyMaximumGust",
        -1,
    );

    const speedForecasts = parseTimeSeries(
        forecastXml,
        "mts-1-1-WindSpeedMS",
        -1,
    );

    const popForecasts = parseTimeSeries(forecastXml, "mts-1-1-PoP", 0);

    const temperatureForecasts = parseTimeSeries(
        forecastXml,
        "mts-1-1-Temperature",
        -100,
    );

    const dewPointForecasts = parseTimeSeries(
        forecastXml,
        "mts-1-1-DewPoint",
        -100,
    );

    const directionForecasts = parseTimeSeries(
        forecastXml,
        "mts-1-1-WindDirection",
        -1,
    );

    const cloudCoverForecasts = parseTimeSeries(
        forecastXml,
        // "mts-1-1-MiddleAndLowCloudCover",
        "mts-1-1-LowCloudCover",
        -1,
    );

    const middleCloudCoverForecasts = parseTimeSeries(
        forecastXml,
        "mts-1-1-MiddleAndLowCloudCover",
        -1,
    );

    const middleOnlyCloudCoverForecasts = parseTimeSeries(
        forecastXml,
        "mts-1-1-MediumCloudCover",
        -1,
    );

    const highCloudCoverForecasts = parseTimeSeries(
        forecastXml,
        "mts-1-1-HighCloudCover",
        -1,
    );

    const totalCloudCoverForecasts = parseTimeSeries(
        forecastXml,
        "mts-1-1-TotalCloudCover",
        -1,
    );

    const locationCollection = forecastXml.querySelector("LocationCollection");
    const locationName = locationCollection?.querySelector("name")?.innerHTML;
    const regionName = locationCollection?.querySelector("region")?.innerHTML;

    const combinedForecasts: WeatherData[] = gustForecasts.map((gust, i) => {
        return {
            source: "forecast",
            gust: gust.value,
            direction: directionForecasts[i]?.value ?? -1,
            speed: speedForecasts[i]?.value ?? -1,
            time: gust.time,
            lowCloudCover: cloudCoverForecasts[i]?.value,
            middleCloudCover: middleCloudCoverForecasts[i]?.value,
            middleOnlyCloudCover: middleOnlyCloudCoverForecasts[i]?.value,
            highCloudCover: highCloudCoverForecasts[i]?.value,
            totalCloudCover: totalCloudCoverForecasts[i]?.value,
            rain: popForecasts[i]?.value,
            temperature: temperatureForecasts[i]?.value,
            dewPoint: dewPointForecasts[i]?.value,
        };
    });

    return {
        forecasts: combinedForecasts,
        forecastName: locationName?.trim() || undefined,
        locationName:
            [locationName, regionName].filter(Boolean).join(", ") || null,
    };
}

export async function fetchFmiObservations(
    fmisid: string,
    options: FmiObservationOptions,
) {
    const obsStartTime = options.startTime;

    const doc = await fmiRequest(
        "fmi::observations::weather::timevaluepair",
        {
            starttime: obsStartTime.toISOString(),
            // endtime:
            parameters: [
                "winddirection",
                "windspeedms",
                "windgust",
                "t2m",
                "td",
            ],
            fmisid,
        },
        {
            ...options,
            cache: fmiObservationCache(fmisid, obsStartTime),
        },
    );

    if (!doc) {
        throw new Error(t("error.stationNotFound", fmisid));
    }

    if (doc === "error") {
        throw new Error(t("error.fmiFetch", fmisid));
    }

    // const allFeatures = Array.from(
    //     doc.querySelectorAll("SF_SpatialSamplingFeature"),
    // ).map((el) => el.getAttribute("gml:id"));
    // console.log(allFeatures.join(", "));

    // <gml:name codeSpace="http://xml.fmi.fi/namespace/locationcode/name">Kouvola Utti lentoasema</gml:name>
    const name = xpath(
        doc,
        "//gml:name[@codeSpace='http://xml.fmi.fi/namespace/locationcode/name']",
    )?.innerHTML;

    if (!name) {
        throw new Error(t("error.stationInvalid", fmisid));
    }

    const coordinates =
        doc.querySelector("pos")?.innerHTML.trim().split(/\s+/).join(",") ??
        null;

    const gusts = parseTimeSeries(doc, "obs-obs-1-1-windgust", -1).reverse();
    const windSpeed = parseTimeSeries(
        doc,
        "obs-obs-1-1-windspeedms",
        -1,
    ).reverse();
    const directions = parseTimeSeries(
        doc,
        "obs-obs-1-1-winddirection",
        -1,
    ).reverse();

    const temperatures = parseTimeSeries(doc, "obs-obs-1-1-t2m", -99).reverse();
    const dewPoints = parseTimeSeries(doc, "obs-obs-1-1-td", -99).reverse();

    const combined: WeatherData[] = gusts.map((gust, i) => {
        return {
            source: "fmi",
            gust: gust.value,
            speed: windSpeed[i]?.value,
            direction: directions[i]?.value,
            time: gust.time,
            middleCloudCover: undefined,
            lowCloudCover: undefined,
            temperature: temperatures[i]?.value,
            dewPoint: dewPoints[i]?.value,
        };
    });

    return { observations: combined, name: name + " (FMI)", coordinates };
}
