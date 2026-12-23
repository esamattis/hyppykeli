import { cn } from "#app/shared/cn.ts";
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

const CELL =
    "latest-wind-cell not-first:border-l not-first:border-border not-first:pl-3";

const LABEL = "mb-1 text-sm text-muted";

const VALUE =
    "latest-value latest-wind m-0 flex items-baseline gap-1 font-heading text-reading whitespace-nowrap tabular-nums";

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
            class="wind-variation-warning inline-flex shrink-0 self-center text-2xl text-danger [--warning-icon-mark-color:var(--color-on-danger)]"
            data-tooltip={label}
            tabindex={0}
        >
            <Icon
                class="origin-center motion-safe:animate-warning-pulse"
                name="warning"
                label={label}
            />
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
        <dd class="hourly-variation-row m-0 flex min-h-6 items-center gap-1 text-xl font-heading tabular-nums">
            <span
                class={cn(
                    "hourly-range w-fit text-xs text-muted",
                    warning ? "has-warning font-bold" : "font-normal",
                )}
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
            <div class="WindSummary wind-summary min-h-20">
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
        <div class="WindSummary wind-summary min-h-20">
            <dl class="summary-metrics wind-metrics m-0 grid grid-cols-3 gap-3">
                <div class={CELL}>
                    <dt class={LABEL}>{t("weather.gust")}</dt>
                    <dd class="gust-value-row m-0 flex items-baseline gap-1 text-xl font-heading tabular-nums">
                        <GustReading />
                    </dd>
                    <HourlyRange metric="gust" range={gustRange} />
                </div>
                <div class={CELL}>
                    <dt class={LABEL}>{t("weather.wind")}</dt>
                    <dd class={VALUE}>
                        {obs?.speed?.toFixed(0) ?? "?"}
                        <span class="unit text-[0.65em] font-normal">m/s</span>
                    </dd>
                    <HourlyRange metric="speed" range={speedRange} />
                </div>
                <div class={CELL}>
                    <dt class={LABEL}>{t("weather.direction")}</dt>
                    <dd class={VALUE}>
                        <WindDirection
                            direction={obs?.direction}
                            fitValue={true}
                        />
                    </dd>
                    <HourlyRange metric="direction" range={directionRange} />
                </div>
            </dl>
        </div>
    );
}
