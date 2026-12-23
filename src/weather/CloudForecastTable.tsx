import { cn } from "#app/shared/cn.ts";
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

/** The row headings stay visible when the table scrolls sideways. */
const FIRST_COLUMN =
    "sticky left-0 z-1 bg-surface-soft px-1.5 py-1 text-left whitespace-nowrap";

const ROW_HEADING = cn(
    FIRST_COLUMN,
    "min-w-[9ch] font-normal whitespace-normal text-muted",
);

const HOUR_CELL = "w-11 min-w-0 px-0 py-1 text-center whitespace-nowrap";

const GROUP_START = "border-t-3 border-t-border";

/** Outline the hovered row over its shaded cells. */
const ROW_OUTLINE =
    "hover:[&>td]:relative hover:*:after:pointer-events-none hover:*:after:absolute hover:*:after:inset-0 hover:*:after:z-2 hover:*:after:border-y-2 hover:*:after:border-primary hover:[&>:first-child]:after:border-s-2 hover:[&>:last-child]:after:border-e-2";

const ALTITUDE_LABEL = "forecast-altitude-label font-semibold text-text";

function dayStartClass(dayStart: boolean | undefined) {
    return dayStart && "forecast-day-start border-s-2 border-s-border";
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
    class: className,
}: {
    values: (number | null | undefined)[];
    dayStarts: boolean[];
    class?: string;
}) {
    return (
        <>
            {values.map((percentage, index) => (
                <td
                    class={cn(
                        "forecast-reading relative h-7",
                        HOUR_CELL,
                        "p-0",
                        dayStartClass(dayStarts[index]),
                        className,
                    )}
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
        <span class="forecast-source-label my-1 block text-2xs leading-none font-medium tracking-[0.03em] text-muted">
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
        <tr class={cn("forecast-group-start", ROW_OUTLINE)}>
            <th class={ROW_HEADING} scope="row">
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
                <td
                    class={cn(
                        "forecast-label",
                        HOUR_CELL,
                        dayStartClass(dayStarts[index]),
                    )}
                >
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
        <tr class={cn(!summary && ROW_OUTLINE)}>
            <th class={cn(ROW_HEADING, "py-0")} scope="row">
                {summary ? <SourceLabel source="FMI" /> : null}
                <span class={ALTITUDE_LABEL}>{row.altitude}</span>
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
    summary,
    dayStarts,
}: {
    summary: boolean;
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
        <tr class={cn("forecast-group-start", !summary && ROW_OUTLINE)}>
            <th class={cn(ROW_HEADING, "py-0", GROUP_START)} scope="row">
                <SourceLabel source="Open-Meteo" />
                <span class={ALTITUDE_LABEL}>{cloudRange}</span>
                <Help
                    label={`${t("cloud.rangeCover", cloudRange)}: ${t("common.help")}`}
                >
                    <h3>{t("cloud.rangeCover", cloudRange)}</h3>
                    <p>{t("cloud.rangeCoverHelp")}</p>
                </Help>
            </th>
            <CoverCells
                class={GROUP_START}
                values={covers}
                dayStarts={dayStarts}
            />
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
        <tr class={ROW_OUTLINE}>
            <th
                class={cn(ROW_HEADING, "py-0")}
                scope="row"
                title={`${level} hPa`}
            >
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
        <figure class="cloud-forecast-scale m-0 mt-3 max-w-80">
            <figcaption class="mb-1 text-xs text-muted">
                {t("cloud.coverScale")}
            </figcaption>
            <div class="cloud-forecast-scale-samples grid grid-cols-6 overflow-hidden rounded-[4px] border border-border">
                {[0, 20, 40, 60, 80, 100].map((percentage) => (
                    <div class="cloud-forecast-scale-sample relative h-7">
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
            class={cn(
                "CloudForecastTable cloud-forecast-details",
                summary && "cloud-forecast-summary",
            )}
        >
            <div
                class="forecast-scroll isolate overflow-x-auto overscroll-x-contain [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
                tabindex={0}
                role="region"
                aria-label={t("cloud.hourlyForecast")}
            >
                <table class="cloud-forecast-table cloud-forecast-detail-table w-max border-separate border-spacing-0 text-xs leading-[1.3] whitespace-nowrap tabular-nums">
                    <thead>
                        <tr>
                            <th class={FIRST_COLUMN} scope="col">
                                {t("weather.clock")}
                            </th>
                            {props.forecasts.map((forecast, index) => (
                                <th
                                    scope="col"
                                    class={cn(
                                        HOUR_CELL,
                                        dayStartClass(dayStarts[index]),
                                    )}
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
                            summary={summary}
                            dayStarts={dayStarts}
                        />
                        {(summary ? [] : openMeteoRows).map((row) => (
                            <PressureLevelRow row={row} dayStarts={dayStarts} />
                        ))}
                    </tbody>
                </table>
            </div>
            {summary ? null : <CoverScale />}
            <p class="cloud-forecast-note m-0 mt-2 text-xs text-muted">
                {t("cloud.forecastTableHelp")}
            </p>
        </div>
    );
}
