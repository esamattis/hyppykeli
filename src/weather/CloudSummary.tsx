import "./CloudSummary.css";
import {
    CompactMetarClouds,
    CompactOpenMeteoCloudLayers,
} from "#app/weather/CompactCloudLayer.tsx";
import { DROPZONE_ELEVATION } from "#app/state/query.ts";
import { FromNow } from "#app/shared/FromNow.tsx";
import { MetarHelp } from "#app/weather/MetarHelp.tsx";
import { Help } from "#app/shared/Help.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { whenAll } from "#app/shared/values.ts";
import { t } from "#app/i18n/index.ts";
import { CloudForecastTable } from "#app/weather/CloudForecastTable.tsx";
import { DataSource } from "#app/weather/DataSource.tsx";
import { loadDetailedCloudForecast } from "#app/weather/refresh.ts";
import { TableDialog } from "#app/weather/WeatherTables.tsx";
import {
    formatCloudBase,
    getLiftedCondensationLevel,
} from "#app/weather/calculations.ts";
import { getOpenMeteoCloudProfile } from "#app/weather/providers/openMeteo.ts";
import {
    FORECAST_SOURCE,
    HOURLY_CLOUD_FORECASTS,
    LATEST_OBSERVATION,
    METARS,
    OM_DATA,
    weatherSourceLabel,
} from "#app/weather/state.ts";
import type {
    MetarData,
    OpenMeteoCloudProfile,
    WeatherData,
} from "#app/weather/types.ts";

function OpenMeteoClouds({
    profile,
}: {
    profile: OpenMeteoCloudProfile | null;
}) {
    return (
        <section
            class="OpenMeteoClouds open-meteo-clouds mt-3"
            aria-label="Open-Meteo"
        >
            <div class="cloud-profile-header">
                <h3 class="cloud-observation-heading text-rem-0-75 font-medium m-0">
                    {t("cloud.modelledLayers")}
                </h3>
                <div class="cloud-source-help">
                    <DataSource sources={["Open-Meteo"]} />
                    <Help
                        id="open-meteo-cloud-help"
                        label={`Open-Meteo · ${t("cloud.modelledLayers")}`}
                    >
                        <h3 class="mt-0">
                            Open-Meteo · {t("cloud.modelledLayers")}
                        </h3>
                        <p>{t("cloud.modelledMeaning")}</p>
                        <p>{t("cloud.modelledCoverage")}</p>
                        <p>{t("cloud.modelledSummaryHelp")}</p>
                        <DataSource sources={["Open-Meteo"]} />
                    </Help>
                </div>
            </div>
            <div class="cloud-profile-content">
                {profile ? (
                    <>
                        <div class="cloud-list cloud-layers compact-cloud-layers font-heading cloud-profile-layers p-0 my-3">
                            {profile.layers.length ? (
                                <CompactOpenMeteoCloudLayers
                                    layers={profile.layers}
                                />
                            ) : (
                                <div class="cloud-clear">
                                    <Icon
                                        name="cloudClear"
                                        size={20}
                                        label={t("cloud.none")}
                                    />
                                    <span>{t("cloud.none")}</span>
                                </div>
                            )}
                        </div>
                        <p class="summary-time text-rem-0-85">
                            <FromNow date={profile.time} />
                        </p>
                    </>
                ) : (
                    <p>{t("cloud.modelUnavailable")}</p>
                )}
            </div>
        </section>
    );
}

/** The cloud base estimated from the latest temperature and dew point. */
function CondensationReading({ latest }: { latest: WeatherData | undefined }) {
    return whenAll([latest?.temperature, latest?.dewPoint], (temp, dew) => (
        <div class="condensation condensation-reading text-rem-0-8">
            <span>
                {t("weather.condensationLevelShort")}{" "}
                {formatCloudBase(getLiftedCondensationLevel(temp, dew), "m")}
            </span>
            <Help id="dewpoint" label={t("weather.condensationLevel")}>
                <h3>{t("weather.condensationLevel")}</h3>
                <p>
                    {t("cloud.estimateHelp", temp.toFixed(1), dew.toFixed(1))}
                    <FromNow date={latest?.time} />
                </p>
                <p>{t("cloud.estimateCaveat")}</p>
                <DataSource sources={[weatherSourceLabel(latest?.source)]} />
            </Help>
        </div>
    ));
}

function ObservedClouds({ metar }: { metar: MetarData }) {
    return (
        <>
            <div class="cloud-observation-header">
                <h3 class="cloud-observation-heading text-rem-0-75 font-medium m-0">
                    {t("cloud.observedLayers")}
                </h3>
                <div class="cloud-source-help">
                    <DataSource sources={["METAR"]} />
                    <MetarHelp report={metar.metar} />
                </div>
            </div>
            <div class="cloud-list cloud-layers compact-cloud-layers font-heading p-0 my-3">
                <CompactMetarClouds metar={metar} />
            </div>
            <div class="cloud-observation-footer text-rem-0-75 mt-3">
                <div class="summary-time text-inherit">
                    <FromNow date={metar.time} />
                </div>
            </div>
        </>
    );
}

function CloudForecast({ forecasts }: { forecasts: WeatherData[] }) {
    return (
        <section
            class="cloud-forecast mt-4 pt-4"
            aria-label={t("cloud.forecast")}
        >
            <div class="forecast-heading mb-3">
                <h3 class="cloud-observation-heading text-rem-0-75 font-medium">
                    {t("cloud.forecast24h")}
                </h3>
                <TableDialog
                    id="cloud-forecast-table"
                    title={t("cloud.forecastTable")}
                    onOpen={() => {
                        void loadDetailedCloudForecast();
                    }}
                >
                    <CloudForecastTable forecasts={forecasts} />
                </TableDialog>
            </div>
            <CloudForecastTable
                forecasts={forecasts.slice(0, 24)}
                summary={true}
            />
        </section>
    );
}

/** The model profile without the levels that have no clouds. */
function getModelledClouds() {
    const profile = getOpenMeteoCloudProfile(
        OM_DATA.value,
        DROPZONE_ELEVATION.value,
    );
    if (!profile) {
        return null;
    }

    const layers = profile.layers.filter((layer) => layer.cover > 0);
    return { ...profile, layers };
}

export function CloudSummary() {
    const metar = METARS.value?.at(-1);
    const modelledClouds = getModelledClouds();
    const latest = LATEST_OBSERVATION.value;

    const forecasts =
        FORECAST_SOURCE.value === "FMI" ? HOURLY_CLOUD_FORECASTS.value : [];

    return (
        <div class="CloudSummary cloud-summary">
            <div class="cloud-card-heading mb-4">
                <h2 class="h2-with-icon">{t("weather.clouds")}</h2>
                <CondensationReading latest={latest} />
            </div>
            <div>
                {metar ? <ObservedClouds metar={metar} /> : null}
                <OpenMeteoClouds profile={modelledClouds} />
            </div>
            {forecasts.length ? <CloudForecast forecasts={forecasts} /> : null}
        </div>
    );
}
