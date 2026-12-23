import { z } from "zod/mini";
import {
    fmiForecastCache,
    fmiObservationCache,
} from "#app/weather/providers/cachePolicies.ts";
import { fetchCached } from "#app/shared/fetchCached.ts";
import { t } from "#app/i18n/index.ts";
import type { WeatherData } from "#app/weather/types.ts";
import type { ResponseCacheTiming } from "#app/shared/fetchCached.ts";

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

function isTimeSeriesResponse(text: string) {
    const doc = new DOMParser().parseFromString(text, "application/xml");

    return (
        !doc.querySelector("parsererror") &&
        doc.getElementsByTagNameNS("*", "ExceptionReport").length === 0 &&
        doc.getElementsByTagNameNS("*", "MeasurementTimeseries").length > 0
    );
}

const timeSeriesResponseSchema = z
    .string()
    .check(z.refine(isTimeSeriesResponse));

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
    options: FmiRequestOptions & { cache: ResponseCacheTiming<string> },
): Promise<Document | undefined | "error"> {
    const url = new URL(`https://opendata.fmi.fi/wfs?request=getFeature`);
    url.searchParams.set("storedquery_id", storedQuery);
    for (const [k, v] of Object.entries(params)) {
        url.searchParams.set(k, v);
    }

    try {
        const result = await fetchCached(url.toString(), {
            format: "text",
            onLoading: options.onLoading,
            signal: options.signal,
            cacheOnly: options.cacheOnly,
            forceFetch: options.forceFetch,
            cache: { ...options.cache, schema: timeSeriesResponseSchema },
        });

        const text = result?.data;
        options.onCacheStatus?.(result?.stale ?? true);
        if (text === undefined) {
            return;
        }

        return new DOMParser().parseFromString(text, "application/xml");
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

function forecastPeriod(range: number) {
    const start = new Date();
    start.setMinutes(0, 0, 0);

    const end = new Date();
    end.setHours(end.getHours() + range, 0, 0, 0);

    return { start, end };
}

function fetchForecastDocument(
    coordinates: string,
    options: FmiForecastOptions,
) {
    const range = Math.max(12, options.range);
    const { start, end } = forecastPeriod(range);

    return fmiRequest(
        // "fmi::forecast::hirlam::surface::point::timevaluepair",
        // "ecmwf::forecast::surface::point::simple",
        // "ecmwf::forecast::surface::point::timevaluepair",
        "fmi::forecast::edited::weather::scandinavia::point::timevaluepair",
        {
            starttime: start.toISOString(),
            endtime: end.toISOString(),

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
            cache: fmiForecastCache(coordinates, range, start),
        },
    );
}

function parseForecasts(doc: Document): WeatherData[] {
    const series = (parameter: string, fallback: number) =>
        parseTimeSeries(doc, `mts-1-1-${parameter}`, fallback);

    const gusts = series("HourlyMaximumGust", -1);
    const speeds = series("WindSpeedMS", -1);
    const rainProbabilities = series("PoP", 0);
    const temperatures = series("Temperature", -100);
    const dewPoints = series("DewPoint", -100);
    const directions = series("WindDirection", -1);
    // const lowCloudCovers = series("MiddleAndLowCloudCover", -1);
    const lowCloudCovers = series("LowCloudCover", -1);
    const middleCloudCovers = series("MiddleAndLowCloudCover", -1);
    const middleOnlyCloudCovers = series("MediumCloudCover", -1);
    const highCloudCovers = series("HighCloudCover", -1);
    const totalCloudCovers = series("TotalCloudCover", -1);

    return gusts.map((gust, i) => ({
        source: "forecast",
        gust: gust.value,
        direction: directions[i]?.value ?? -1,
        speed: speeds[i]?.value ?? -1,
        time: gust.time,
        lowCloudCover: lowCloudCovers[i]?.value,
        middleCloudCover: middleCloudCovers[i]?.value,
        middleOnlyCloudCover: middleOnlyCloudCovers[i]?.value,
        highCloudCover: highCloudCovers[i]?.value,
        totalCloudCover: totalCloudCovers[i]?.value,
        rain: rainProbabilities[i]?.value,
        temperature: temperatures[i]?.value,
        dewPoint: dewPoints[i]?.value,
    }));
}

function parseForecastLocation(doc: Document) {
    const collection = doc.querySelector("LocationCollection");
    const name = collection?.querySelector("name")?.innerHTML;
    const region = collection?.querySelector("region")?.innerHTML;

    return {
        forecastName: name?.trim() || undefined,
        locationName: [name, region].filter(Boolean).join(", ") || null,
    };
}

export async function fetchFmiForecasts(
    coordinates: string,
    options: FmiForecastOptions,
) {
    const doc = await fetchForecastDocument(coordinates, options);
    if (!doc || doc === "error") {
        return false;
    }

    // const allFeatures = Array.from(
    //     doc.querySelectorAll("SF_SpatialSamplingFeature"),
    // ).map((el) => el.getAttribute("gml:id"));
    // console.log(allFeatures);

    return {
        forecasts: parseForecasts(doc),
        ...parseForecastLocation(doc),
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
