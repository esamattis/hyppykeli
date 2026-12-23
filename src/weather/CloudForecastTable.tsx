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
    const openMeteo = OM_DATA.value;
    const elevation = DROPZONE_ELEVATION.value;
    const exitHeight = getJumpRunExitHeight();
    const cloudRange = `0–${exitHeight / 1000} km`;
    const openMeteoIndexes = new Map(
        openMeteo?.hourly.time.map((time, index) => [
            forecastTime(time, openMeteo.utc_offset_seconds).getTime(),
            index,
        ]) ?? [],
    );

    const openMeteoRows = CLOUD_FORECAST_LEVELS.map((level) => ({
        level,
        layers: props.forecasts.map((forecast) =>
            getOpenMeteoCloudLayer(
                openMeteo,
                openMeteoIndexes.get(forecast.time.getTime()),
                level,
                elevation,
            ),
        ),
    }));
    const openMeteoCover = props.forecasts.map((_, index) => {
        const layers = openMeteoRows.flatMap(({ layers }) => {
            const layer = layers[index];
            return layer ? [layer] : [];
        });
        // Use the closest sampled level as the top of the range. On a tie,
        // prefer the lower level so we do not include an extra layer above exit.
        const nearest = layers.toSorted(
            (a, b) =>
                Math.abs(a.height - exitHeight) -
                    Math.abs(b.height - exitHeight) || a.height - b.height,
        )[0];
        return nearest
            ? Math.max(
                  ...layers
                      .filter((layer) => layer.height <= nearest.height)
                      .map((layer) => layer.cover),
              )
            : null;
    });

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
                            <tr class="forecast-group-start">
                                <th class="font-normal" scope="row">
                                    <span class="forecast-source-label text-rem-0-6 font-medium mt-1 mb-1">
                                        FMI
                                    </span>
                                    {t("weather.condensationLevelShort")}
                                    <Help
                                        label={`${t("weather.condensationLevel")}: ${t("common.help")}`}
                                    >
                                        <h3>
                                            {t("weather.condensationLevel")}
                                        </h3>
                                        <p>
                                            {t(
                                                "cloud.condensationForecastHelp",
                                            )}
                                        </p>
                                    </Help>
                                </th>
                                {props.forecasts.map((forecast, index) => (
                                    <td
                                        class={`forecast-label${dayStarts[index] ? " forecast-day-start" : ""}`}
                                    >
                                        {whenAll(
                                            [
                                                forecast.temperature,
                                                forecast.dewPoint,
                                            ],
                                            (temp, dew) =>
                                                `${getLiftedCondensationLevel(temp, dew)}M`,
                                        ) ?? "—"}
                                    </td>
                                ))}
                            </tr>
                        )}
                        {[
                            {
                                label: t("cloud.totalCover"),
                                altitude: "0+ km",
                                help: t("cloud.totalCoverHelp"),
                                values: props.forecasts.map(
                                    (forecast) => forecast.totalCloudCover,
                                ),
                            },
                            {
                                label: t("cloud.highCover"),
                                altitude: "5–9+ km",
                                help: t("cloud.highCoverHelp"),
                                values: props.forecasts.map(
                                    (forecast) => forecast.highCloudCover,
                                ),
                            },
                            {
                                label: t("cloud.middleCover"),
                                altitude: "2–6 km",
                                help: t("cloud.middleCoverHelp"),
                                values: props.forecasts.map(
                                    (forecast) => forecast.middleOnlyCloudCover,
                                ),
                            },
                            {
                                label: t("cloud.middleAndLowCover"),
                                altitude: "0–6 km",
                                help: t("cloud.middleAndLowCoverHelp"),
                                values: props.forecasts.map(
                                    (forecast) => forecast.middleCloudCover,
                                ),
                            },
                            {
                                label: t("cloud.lowCover"),
                                summary: true,
                                altitude: "0–2 km",
                                help: t("cloud.lowCoverHelp"),
                                values: props.forecasts.map(
                                    (forecast) => forecast.lowCloudCover,
                                ),
                            },
                        ]
                            .filter((row) => !summary || row.summary)
                            .map((row) => (
                                <tr>
                                    <th class="font-normal" scope="row">
                                        {summary ? (
                                            <span class="forecast-source-label text-rem-0-6 font-medium mt-1 mb-1">
                                                FMI
                                            </span>
                                        ) : null}
                                        <span class="forecast-altitude-label font-semibold">
                                            {row.altitude}
                                        </span>
                                        <Help
                                            label={`${row.label}: ${t("common.help")}`}
                                        >
                                            <h3>{row.label}</h3>
                                            <p>{row.help}</p>
                                            <p>{t("cloud.fmiCoverHelp")}</p>
                                        </Help>
                                    </th>
                                    {row.values.map((percentage, index) => (
                                        <td
                                            class={`forecast-reading${dayStarts[index] ? " forecast-day-start" : ""}`}
                                        >
                                            {isNullish(percentage) ? (
                                                "—"
                                            ) : (
                                                <CloudCoverSquare
                                                    percentage={percentage}
                                                />
                                            )}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        <tr class="forecast-group-start">
                            <th class="font-normal" scope="row">
                                <span class="forecast-source-label text-rem-0-6 font-medium mt-1 mb-1">
                                    Open-Meteo
                                </span>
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
                            {openMeteoCover.map((percentage, index) => (
                                <td
                                    class={`forecast-reading${dayStarts[index] ? " forecast-day-start" : ""}`}
                                >
                                    {isNullish(percentage) ? (
                                        "—"
                                    ) : (
                                        <CloudCoverSquare
                                            percentage={percentage}
                                        />
                                    )}
                                </td>
                            ))}
                        </tr>
                        {(summary ? [] : openMeteoRows).map(
                            ({ level, layers }) => {
                                const rowAltitude = layers.find(
                                    (layer) => layer,
                                )?.height;

                                return (
                                    <tr>
                                        <th
                                            class="font-normal"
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
                                        {layers.map((layer, index) => {
                                            const cover = layer?.cover;
                                            return (
                                                <td
                                                    class={`forecast-reading${dayStarts[index] ? " forecast-day-start" : ""}`}
                                                >
                                                    {isNullish(cover) ? (
                                                        "—"
                                                    ) : (
                                                        <CloudCoverSquare
                                                            percentage={cover}
                                                        />
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                );
                            },
                        )}
                    </tbody>
                </table>
            </div>
            {summary ? null : (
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
            )}
            <p class="cloud-forecast-note text-rem-0-75 m-0 mt-2">
                {t("cloud.forecastTableHelp")}
            </p>
        </div>
    );
}
