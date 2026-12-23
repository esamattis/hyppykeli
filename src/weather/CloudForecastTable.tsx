import "./CloudForecastTable.css";
import { DROPZONE_ELEVATION } from "#app/state/query.ts";
import { getJumpRunExitHeight } from "#app/map/mapState.ts";
import { Help } from "#app/shared/Help.tsx";
import { formatClock, formatDate } from "#app/shared/dates.ts";
import { isNullish, whenAll } from "#app/shared/values.ts";
import { t } from "#app/i18n/index.ts";
import { ForecastAltitude } from "#app/weather/ForecastAltitude.tsx";
import { CloudCoverSquare } from "#app/weather/CloudIndicators.tsx";
import { getLiftedCondensationLevel } from "#app/weather/calculations.ts";
import {
    forecastTime,
    getOpenMeteoCloudLayer,
} from "#app/weather/providers/openMeteo.ts";
import { OM_DATA } from "#app/weather/state.ts";
import type {
    OpenMeteoCloudPressureLevel,
    WeatherData,
} from "#app/weather/types.ts";

const CLOUD_FORECAST_LEVELS: OpenMeteoCloudPressureLevel[] = [
    "600",
    "700",
    "850",
    "925",
    "1000",
];

type CloudLayerSample = NonNullable<ReturnType<typeof getOpenMeteoCloudLayer>>;
type OpenMeteoRow = ReturnType<typeof getOpenMeteoRows>[number];

interface FmiCoverRow {
    label: string;
    altitude: string;
    help: string;
    /** Also shown in the summary table. */
    summary?: boolean;
    values: (number | undefined)[];
}

function dayStartClass(dayStart: boolean | undefined) {
    return dayStart ? " forecast-day-start" : "";
}

function getOpenMeteoRows(forecasts: WeatherData[]) {
    const openMeteo = OM_DATA.value;
    const elevation = DROPZONE_ELEVATION.value;

    const openMeteoIndexes = new Map(
        openMeteo?.hourly.time.map((time, index) => [
            forecastTime(time, openMeteo.utc_offset_seconds).getTime(),
            index,
        ]) ?? [],
    );

    return CLOUD_FORECAST_LEVELS.map((level) => ({
        level,
        layers: forecasts.map((forecast) =>
            getOpenMeteoCloudLayer(
                openMeteo,
                openMeteoIndexes.get(forecast.time.getTime()),
                level,
                elevation,
            ),
        ),
    }));
}

/** The densest cloud cover from the ground to the exit height. */
function getCoverBelowExit(layers: CloudLayerSample[], exitHeight: number) {
    // Use the closest sampled level as the top of the range. On a tie,
    // prefer the lower level so we do not include an extra layer above exit.
    const nearest = layers.toSorted(
        (a, b) =>
            Math.abs(a.height - exitHeight) - Math.abs(b.height - exitHeight) ||
            a.height - b.height,
    )[0];

    if (!nearest) {
        return null;
    }

    const covers = layers
        .filter((layer) => layer.height <= nearest.height)
        .map((layer) => layer.cover);

    return Math.max(...covers);
}

function getFmiCoverRows(forecasts: WeatherData[]): FmiCoverRow[] {
    return [
        {
            label: t("cloud.totalCover"),
            altitude: "0+ km",
            help: t("cloud.totalCoverHelp"),
            values: forecasts.map((forecast) => forecast.totalCloudCover),
        },
        {
            label: t("cloud.highCover"),
            altitude: "5–9+ km",
            help: t("cloud.highCoverHelp"),
            values: forecasts.map((forecast) => forecast.highCloudCover),
        },
        {
            label: t("cloud.middleCover"),
            altitude: "2–6 km",
            help: t("cloud.middleCoverHelp"),
            values: forecasts.map((forecast) => forecast.middleOnlyCloudCover),
        },
        {
            label: t("cloud.middleAndLowCover"),
            altitude: "0–6 km",
            help: t("cloud.middleAndLowCoverHelp"),
            values: forecasts.map((forecast) => forecast.middleCloudCover),
        },
        {
            label: t("cloud.lowCover"),
            summary: true,
            altitude: "0–2 km",
            help: t("cloud.lowCoverHelp"),
            values: forecasts.map((forecast) => forecast.lowCloudCover),
        },
    ];
}

function CoverCells({
    values,
    dayStarts,
}: {
    values: (number | null | undefined)[];
    dayStarts: boolean[];
}) {
    return (
        <>
            {values.map((percentage, index) => (
                <td
                    class={`forecast-reading${dayStartClass(dayStarts[index])}`}
                >
                    {isNullish(percentage) ? (
                        "—"
                    ) : (
                        <CloudCoverSquare percentage={percentage} />
                    )}
                </td>
            ))}
        </>
    );
}

function SourceLabel({ source }: { source: string }) {
    return (
        <span class="forecast-source-label text-rem-0-6 font-medium mt-1 mb-1">
            {source}
        </span>
    );
}

function CondensationRow({
    forecasts,
    dayStarts,
}: {
    forecasts: WeatherData[];
    dayStarts: boolean[];
}) {
    return (
        <tr class="forecast-group-start">
            <th class="font-normal" scope="row">
                <SourceLabel source="FMI" />
                {t("weather.condensationLevelShort")}
                <Help
                    label={`${t("weather.condensationLevel")}: ${t("common.help")}`}
                >
                    <h3>{t("weather.condensationLevel")}</h3>
                    <p>{t("cloud.condensationForecastHelp")}</p>
                </Help>
            </th>
            {forecasts.map((forecast, index) => (
                <td class={`forecast-label${dayStartClass(dayStarts[index])}`}>
                    {whenAll(
                        [forecast.temperature, forecast.dewPoint],
                        (temp, dew) =>
                            `${getLiftedCondensationLevel(temp, dew)}M`,
                    ) ?? "—"}
                </td>
            ))}
        </tr>
    );
}

function FmiRow({
    row,
    summary,
    dayStarts,
}: {
    row: FmiCoverRow;
    summary: boolean;
    dayStarts: boolean[];
}) {
    return (
        <tr>
            <th class="font-normal" scope="row">
                {summary ? <SourceLabel source="FMI" /> : null}
                <span class="forecast-altitude-label font-semibold">
                    {row.altitude}
                </span>
                <Help label={`${row.label}: ${t("common.help")}`}>
                    <h3>{row.label}</h3>
                    <p>{row.help}</p>
                    <p>{t("cloud.fmiCoverHelp")}</p>
                </Help>
            </th>
            <CoverCells values={row.values} dayStarts={dayStarts} />
        </tr>
    );
}

/** Cloud cover between the ground and the exit height. */
function ExitRangeRow({
    openMeteoRows,
    exitHeight,
    dayStarts,
}: {
    openMeteoRows: OpenMeteoRow[];
    exitHeight: number;
    dayStarts: boolean[];
}) {
    const cloudRange = `0–${exitHeight / 1000} km`;

    const covers = dayStarts.map((_, index) => {
        const layers = openMeteoRows.flatMap((row) => {
            const layer = row.layers[index];
            return layer ? [layer] : [];
        });

        return getCoverBelowExit(layers, exitHeight);
    });

    return (
        <tr class="forecast-group-start">
            <th class="font-normal" scope="row">
                <SourceLabel source="Open-Meteo" />
                <span class="forecast-altitude-label font-semibold">
                    {cloudRange}
                </span>
                <Help
                    label={`${t("cloud.rangeCover", cloudRange)}: ${t("common.help")}`}
                >
                    <h3>{t("cloud.rangeCover", cloudRange)}</h3>
                    <p>{t("cloud.rangeCoverHelp")}</p>
                </Help>
            </th>
            <CoverCells values={covers} dayStarts={dayStarts} />
        </tr>
    );
}

function PressureLevelRow({
    row: { level, layers },
    dayStarts,
}: {
    row: OpenMeteoRow;
    dayStarts: boolean[];
}) {
    const rowAltitude = layers.find((layer) => layer)?.height;

    return (
        <tr>
            <th class="font-normal" scope="row" title={`${level} hPa`}>
                {isNullish(rowAltitude) ? (
                    t("common.noData")
                ) : (
                    <ForecastAltitude
                        height={rowAltitude}
                        reference={`${level} hPa · ${t("cloud.altitudeAboveDropzone")}`}
                    />
                )}
            </th>
            <CoverCells
                values={layers.map((layer) => layer?.cover)}
                dayStarts={dayStarts}
            />
        </tr>
    );
}

function CoverScale() {
    return (
        <figure class="cloud-forecast-scale m-0 mt-3">
            <figcaption class="text-rem-0-7 mb-1">
                {t("cloud.coverScale")}
            </figcaption>
            <div class="cloud-forecast-scale-samples">
                {[0, 20, 40, 60, 80, 100].map((percentage) => (
                    <div class="cloud-forecast-scale-sample">
                        <CloudCoverSquare percentage={percentage} />
                    </div>
                ))}
            </div>
        </figure>
    );
}

export function CloudForecastTable(props: {
    forecasts: WeatherData[];
    summary?: boolean;
}) {
    const summary = props.summary ?? false;

    const dayStarts = props.forecasts.map(
        (forecast, index) =>
            index > 0 &&
            forecast.time.toDateString() !==
                props.forecasts[index - 1]?.time.toDateString(),
    );

    const exitHeight = getJumpRunExitHeight();
    const openMeteoRows = getOpenMeteoRows(props.forecasts);

    const fmiRows = getFmiCoverRows(props.forecasts).filter(
        (row) => !summary || row.summary,
    );

    return (
        <div
            class={`CloudForecastTable cloud-forecast-details${summary ? " cloud-forecast-summary" : ""}`}
        >
            <div
                class="forecast-scroll"
                tabindex={0}
                role="region"
                aria-label={t("cloud.hourlyForecast")}
            >
                <table class="cloud-forecast-table cloud-forecast-detail-table text-rem-0-75">
                    <thead>
                        <tr>
                            <th scope="col">{t("weather.clock")}</th>
                            {props.forecasts.map((forecast, index) => (
                                <th
                                    scope="col"
                                    class={
                                        dayStarts[index]
                                            ? "forecast-day-start"
                                            : ""
                                    }
                                    data-tooltip={formatDate(forecast.time)}
                                >
                                    {formatClock(forecast.time)}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {summary ? null : (
                            <CondensationRow
                                forecasts={props.forecasts}
                                dayStarts={dayStarts}
                            />
                        )}
                        {fmiRows.map((row) => (
                            <FmiRow
                                row={row}
                                summary={summary}
                                dayStarts={dayStarts}
                            />
                        ))}
                        <ExitRangeRow
                            openMeteoRows={openMeteoRows}
                            exitHeight={exitHeight}
                            dayStarts={dayStarts}
                        />
                        {(summary ? [] : openMeteoRows).map((row) => (
                            <PressureLevelRow row={row} dayStarts={dayStarts} />
                        ))}
                    </tbody>
                </table>
            </div>
            {summary ? null : <CoverScale />}
            <p class="cloud-forecast-note text-rem-0-75 m-0 mt-2">
                {t("cloud.forecastTableHelp")}
            </p>
        </div>
    );
}
