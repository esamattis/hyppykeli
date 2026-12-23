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

export function WindSummary() {
    const obs = LATEST_OBSERVATION.value;

    if (obs && !hasValidAverageWindData(obs)) {
        return (
            <div class="WindSummary wind-summary">
                <p>{t("common.noData")}</p>
            </div>
        );
    }

    const observations =
        obs && OBSERVATIONS.value.includes(obs)
            ? OBSERVATIONS.value
            : obs
              ? [obs, ...OBSERVATIONS.value]
              : OBSERVATIONS.value;
    const now = Date.now();
    const gustRange = getHourlyWindRange(observations, "gust", now);
    const directionRange = getHourlyWindRange(observations, "direction", now);
    function hourlyRange(key: "gust" | "speed" | "direction") {
        const range =
            key === "gust"
                ? gustRange
                : key === "direction"
                  ? directionRange
                  : getHourlyWindRange(observations, key, now);
        if (!range) return null;
        const unit = key === "direction" ? "°" : " m/s";
        const warning = key === "speed" ? null : variationWarning(key);
        return (
            <dd class="hourly-variation-row text-rem-1-25 font-heading">
                <span
                    class={
                        "hourly-range text-rem-0-8" +
                        (warning ? " has-warning font-bold" : " font-normal")
                    }
                    data-tooltip={t(
                        key === "direction"
                            ? "weather.directionVariationHelp"
                            : "weather.windVariationHelp",
                    )}
                    tabindex={0}
                >
                    Δ {Math.round(range.max - range.min)}
                    {unit}
                </span>
                {warning}
            </dd>
        );
    }
    function variationWarning(key: "gust" | "direction") {
        const range = key === "gust" ? gustRange : directionRange;
        if (
            !range ||
            !(key === "gust"
                ? range.max - range.min >= 8
                : range.max - range.min >= 100)
        )
            return null;
        const label = t(
            key === "gust"
                ? "weather.gustVariationWarning"
                : "weather.directionVariationWarning",
            (range.max - range.min).toFixed(1),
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

    return (
        <div class="WindSummary wind-summary">
            <dl class="summary-metrics wind-metrics">
                <div class="latest-wind-cell">
                    <dt class="text-rem-0-85">{t("weather.gust")}</dt>
                    <dd class="gust-value-row text-rem-1-25 font-heading">
                        <GustReading />
                    </dd>
                    {hourlyRange("gust")}
                </div>
                <div class="latest-wind-cell">
                    <dt class="text-rem-0-85">{t("weather.wind")}</dt>
                    <dd class="latest-value text-reading font-heading latest-wind">
                        {obs?.speed?.toFixed(0) ?? "?"}
                        <span class="unit text-em-0-65 font-normal">m/s</span>
                    </dd>
                    {hourlyRange("speed")}
                </div>
                <div class="latest-wind-cell">
                    <dt class="text-rem-0-85">{t("weather.direction")}</dt>
                    <dd class="latest-value text-reading font-heading latest-wind">
                        <WindDirection
                            direction={obs?.direction}
                            value={true}
                        />
                    </dd>
                    {hourlyRange("direction")}
                </div>
            </dl>
        </div>
    );
}
