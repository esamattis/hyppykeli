import "./WindSummary.css";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import { WindDirection } from "#app/weather/WeatherTables.tsx";
import { GustReading } from "#app/weather/GustReading.tsx";
import {
    getHourlyWindRange,
    hasValidAverageWindData,
} from "#app/weather/calculations.ts";
import { LATEST_OBSERVATION, OBSERVATIONS } from "#app/weather/state.ts";
import type { WindRange } from "#app/weather/calculations.ts";
import type { WeatherData } from "#app/weather/types.ts";

type WindMetric = "gust" | "speed" | "direction";

/** Add the latest reading when it comes from another source than the history. */
function withLatest(
    observations: WeatherData[],
    latest: WeatherData | undefined,
) {
    if (!latest || observations.includes(latest)) {
        return observations;
    }

    return [latest, ...observations];
}

/** A warning when the gust or direction varied a lot during the last hour. */
function variationWarning(metric: "gust" | "direction", range: WindRange) {
    const variation = range.max - range.min;
    const threshold = metric === "gust" ? 8 : 100;
    if (!(variation >= threshold)) {
        return null;
    }

    const label = t(
        metric === "gust"
            ? "weather.gustVariationWarning"
            : "weather.directionVariationWarning",
        variation.toFixed(1),
    );

    return (
        <span
            class="wind-variation-warning text-rem-1-5"
            data-tooltip={label}
            tabindex={0}
        >
            <Icon name="warning" label={label} />
        </span>
    );
}

function HourlyRange({
    metric,
    range,
}: {
    metric: WindMetric;
    range: WindRange | undefined;
}) {
    if (!range) {
        return null;
    }

    const unit = metric === "direction" ? "°" : " m/s";
    const warning = metric === "speed" ? null : variationWarning(metric, range);
    const help = t(
        metric === "direction"
            ? "weather.directionVariationHelp"
            : "weather.windVariationHelp",
    );

    return (
        <dd class="hourly-variation-row text-rem-1-25 font-heading">
            <span
                class={
                    "hourly-range text-rem-0-8" +
                    (warning ? " has-warning font-bold" : " font-normal")
                }
                data-tooltip={help}
                tabindex={0}
            >
                Δ {Math.round(range.max - range.min)}
                {unit}
            </span>
            {warning}
        </dd>
    );
}

export function WindSummary() {
    const obs = LATEST_OBSERVATION.value;

    if (obs && !hasValidAverageWindData(obs)) {
        return (
            <div class="WindSummary wind-summary">
                <p>{t("common.noData")}</p>
            </div>
        );
    }

    const observations = withLatest(OBSERVATIONS.value, obs);
    const now = Date.now();
    const gustRange = getHourlyWindRange(observations, "gust", now);
    const speedRange = getHourlyWindRange(observations, "speed", now);
    const directionRange = getHourlyWindRange(observations, "direction", now);

    return (
        <div class="WindSummary wind-summary">
            <dl class="summary-metrics wind-metrics">
                <div class="latest-wind-cell">
                    <dt class="text-rem-0-85">{t("weather.gust")}</dt>
                    <dd class="gust-value-row text-rem-1-25 font-heading">
                        <GustReading />
                    </dd>
                    <HourlyRange metric="gust" range={gustRange} />
                </div>
                <div class="latest-wind-cell">
                    <dt class="text-rem-0-85">{t("weather.wind")}</dt>
                    <dd class="latest-value text-reading font-heading latest-wind">
                        {obs?.speed?.toFixed(0) ?? "?"}
                        <span class="unit text-em-0-65 font-normal">m/s</span>
                    </dd>
                    <HourlyRange metric="speed" range={speedRange} />
                </div>
                <div class="latest-wind-cell">
                    <dt class="text-rem-0-85">{t("weather.direction")}</dt>
                    <dd class="latest-value text-reading font-heading latest-wind">
                        <WindDirection
                            direction={obs?.direction}
                            value={true}
                        />
                    </dd>
                    <HourlyRange metric="direction" range={directionRange} />
                </div>
            </dl>
        </div>
    );
}
