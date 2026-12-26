import { cn } from "#app/shared/cn.ts";
import { formatClock, formatDate, humanDayText } from "#app/shared/dates.ts";
import { RESOLVED_THEME } from "#app/state/theme.ts";
import { getTheme } from "#app/styles/tokens.ts";
import { t } from "#app/i18n/index.ts";
import { PANEL } from "#app/shared/panel.ts";
import { freshness } from "#app/weather/freshness.ts";
import { DataSource } from "#app/weather/DataSource.tsx";
import {
    FORECASTS,
    FORECAST_SOURCE,
    HAS_WIND_OBSERVATIONS,
    HOVERED_OBSERVATION,
    OBSERVATIONS,
    OBSERVATION_SOURCE,
    STALE_FORECASTS,
} from "#app/weather/state.ts";
import { effect } from "@preact/signals";
import {
    CategoryScale,
    Chart,
    Interaction,
    LineController,
    LineElement,
    LinearScale,
    PointElement,
    Tooltip,
} from "chart.js";
import { isViewShown } from "#app/state/mobileView.ts";
import { useEffect, useRef } from "preact/hooks";
import type { WeatherData } from "#app/weather/types.ts";
import type { Signal } from "@preact/signals";
import type { ChartConfiguration, Plugin } from "chart.js";
import type { ComponentChildren } from "preact";

// Only what the line charts below need; the rest stays out of the bundle.
Chart.register(
    CategoryScale,
    LinearScale,
    LineController,
    LineElement,
    PointElement,
    Tooltip,
);

function getDefaultGraphOptions(
    signal: Signal<WeatherData[]>,
    reverse: boolean,
): ChartConfiguration {
    const theme = getTheme();
    Chart.defaults.font.family = theme.font;
    Chart.defaults.font.size = theme.fontSize;
    Chart.defaults.color = theme.muted;
    Chart.defaults.borderColor = theme.border;
    Chart.defaults.backgroundColor = theme.surface;
    Chart.defaults.plugins.tooltip.backgroundColor = theme.text;
    Chart.defaults.plugins.tooltip.titleColor = theme.surface;
    Chart.defaults.plugins.tooltip.bodyColor = theme.surface;
    Chart.defaults.plugins.tooltip.footerColor = theme.surface;
    Chart.defaults.plugins.tooltip.multiKeyBackground = theme.surface;
    return {
        type: "line",
        plugins: [createHoverPlugin(signal, reverse)],
        data: {
            labels: [],
            datasets: [],
        },
        options: {
            maintainAspectRatio: false,
            transitions: {
                // A chart in a hidden mobile view has no size. Without this it
                // grows from its corner when the view is first opened.
                attach: { animation: { duration: 0 } },
            },
            plugins: {
                legend: { display: false },
            },
            interaction: {
                mode: "index",
                axis: "x",
                intersect: false,
            },
            scales: {
                y: {
                    beginAtZero: true,
                },
            },
        },
    };
}

type Theme = ReturnType<typeof getTheme>;

/** Settings shared by every line in both charts. */
const LINE_STYLE = {
    spanGaps: true,
    borderJoinStyle: "round",
    pointRadius: 0,
    borderWidth: 2,
    pointHoverRadius: 10,
} as const;

const FORECAST_LINE_STYLE = {
    ...LINE_STYLE,
    cubicInterpolationMode: "monotone",
    borderWidth: 5,
} as const;

/** Both charts share a y scale, so it covers observations and forecasts. */
function getMaxY() {
    const maxWind = [...OBSERVATIONS.value, ...FORECASTS.value].reduce(
        (max, point) => Math.max(max, point.gust ?? 0, point.speed ?? 0),
        11,
    );

    return Math.ceil(maxWind / 2) * 2;
}

function applyChartTheme(chart: Chart, theme: Theme, yMax: number) {
    chart.options.color = theme.muted;
    chart.options.borderColor = theme.border;

    chart.options.plugins = {
        legend: { display: false },
        tooltip: {
            backgroundColor: theme.text,
            titleColor: theme.surface,
            bodyColor: theme.surface,
            footerColor: theme.surface,
            multiKeyBackground: theme.surface,
        },
    };

    chart.options.scales = {
        x: {
            ticks: {
                minRotation: 0,
                maxRotation: 0,
                color: theme.muted,
            },
            grid: { color: theme.border },
            border: { color: theme.border },
            // Reserve one row even when a provider has no time labels.
            afterFit: (scale) => {
                scale.height = theme.fontSize * 2.5;
            },
        },
        y: {
            min: 0,
            max: yMax,
            ticks: { stepSize: 2, color: theme.muted },
            grid: { color: theme.border },
            border: { color: theme.border },
        },
    };
}

function createWarningLines(data: WeatherData[], theme: Theme) {
    return [
        {
            label: t("weather.licensed"),
            data: data.map(() => 11),
            borderColor: theme.danger,
            pointRadius: 0,
        },
        {
            label: t("weather.students"),
            data: data.map(() => 8),
            borderColor: theme.warning,
            pointRadius: 0,
        },
    ];
}

/** Observations arrive newest first and are drawn oldest first. */
function updateObservationChart(chart: Chart, theme: Theme) {
    const points = OBSERVATIONS.value;

    chart.data.labels = points
        .map((point) => formatClock(point.time))
        .reverse();

    chart.data.datasets = [
        {
            ...LINE_STYLE,
            label: t("weather.gustUnit"),
            data: points.map((point) => point.gust ?? 0).reverse(),
            borderColor: theme.primary,
        },
        {
            ...LINE_STYLE,
            label: t("weather.windUnit"),
            data: points.map((point) => point.speed ?? 0).reverse(),
            borderColor: theme.sky,
        },
        ...createWarningLines(points, theme),
    ];

    // "none" disables the update animation.
    // It is too flashy when the array is fully replaced.
    chart.update("none");
}

function updateForecastChart(chart: Chart, theme: Theme) {
    const points = FORECASTS.value;

    chart.data.labels = points.map((point) => formatClock(point.time));

    chart.data.datasets = [
        {
            ...FORECAST_LINE_STYLE,
            label: t("weather.gustForecastUnit"),
            data: points.map((point) => point.gust ?? 0),
            borderColor: theme.primary,
            borderDash: [5, 5],
        },
        {
            ...FORECAST_LINE_STYLE,
            label: t("weather.windUnit"),
            data: points.map((point) => point.speed ?? 0),
            borderColor: theme.sky,
            borderDash: [5, 5],
        },
        ...createWarningLines(points, theme),
    ];

    chart.update("none");
}

function updateCharts(
    observationChart: Chart | null,
    forecastChart: Chart | null,
) {
    const theme = getTheme();
    const yMax = getMaxY();

    for (const chart of [observationChart, forecastChart]) {
        if (chart) {
            applyChartTheme(chart, theme, yMax);
        }
    }

    if (observationChart) {
        updateObservationChart(observationChart, theme);
    }

    if (forecastChart) {
        updateForecastChart(forecastChart, theme);
    }
}

/**
 * On mobile a card fills the space between the page title and the bottom bar, so
 * that a whole chart is visible at once. 8rem covers the title and the margins.
 */
const CARD =
    "Graph max-desktop:flex max-desktop:h-[clamp(350px,calc(100svh-var(--bottom-bar-height)-8rem),720px)] max-desktop:flex-col";

/** On mobile the chart takes what the heading and legend leave of the card. */
const CHART =
    "chart relative rounded-sm bg-surface max-desktop:min-h-0 max-desktop:flex-1 desktop:h-[clamp(350px,70vh,600px)]";

function GraphLegend({ forecast }: { forecast: boolean }) {
    const labels = [
        [
            t(forecast ? "weather.gustForecastUnit" : "weather.gustUnit"),
            "var(--color-primary)",
        ],
        [t("weather.windUnit"), "var(--color-sky)"],
        [t("weather.licensed"), "var(--color-danger)"],
        [t("weather.students"), "var(--color-warning)"],
    ];

    return (
        <div class="GraphLegend chart-legend mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1 text-muted">
            {labels.map(([label, color], index) => (
                <span
                    class={cn(
                        "legend-item flex items-center gap-1.5 text-xs font-normal whitespace-nowrap",
                        forecast && index < 2 && "forecast",
                    )}
                >
                    <span
                        class={cn(
                            "legend-swatch flex-none basis-4 border-0 border-t-3 border-(--legend-color)",
                            forecast && index < 2 && "border-dashed",
                        )}
                        style={`--legend-color: ${color}`}
                        aria-hidden="true"
                    />
                    {label}
                </span>
            ))}
        </div>
    );
}

export function Graph(props: {
    observationsTable: ComponentChildren;
    forecastsTable: ComponentChildren;
}) {
    const obsChartRef = useRef<HTMLCanvasElement>(null);
    const foreChartRef = useRef<HTMLCanvasElement>(null);

    useEffect(() => {
        let obsChart: Chart | null = null;
        let foreChart: Chart | null = null;

        if (obsChartRef.current) {
            obsChart = new Chart(
                obsChartRef.current,
                getDefaultGraphOptions(OBSERVATIONS, true),
            );
        }

        if (foreChartRef.current) {
            foreChart = new Chart(
                foreChartRef.current,
                getDefaultGraphOptions(FORECASTS, false),
            );
        }

        const unsubscribe = effect(() => {
            // Canvas colors need an explicit update when appearance changes.
            void RESOLVED_THEME.value;
            updateCharts(obsChart, foreChart);
        });

        return () => {
            unsubscribe();
            obsChart?.destroy();
            foreChart?.destroy();
        };
    }, [HAS_WIND_OBSERVATIONS.value]);

    const clearHoveredObservation = () => {
        HOVERED_OBSERVATION.value = undefined;
    };

    return (
        <>
            {HAS_WIND_OBSERVATIONS.value ? (
                <div
                    id="observations-graph"
                    class={cn(
                        CARD,
                        "[grid-area:observations-graph]",
                        PANEL,
                        isViewShown("charts")
                            ? undefined
                            : "max-desktop:hidden",
                    )}
                >
                    <div class="chart-heading mb-3.5 flex items-start justify-between gap-3">
                        <h2 class="m-0">
                            {t("weather.observations")}
                            <span class="date ml-[1ch] text-sm font-normal">
                                {formatDate(new Date())}
                            </span>
                        </h2>
                        <DataSource
                            class="ml-auto"
                            sources={[OBSERVATION_SOURCE.value]}
                        />
                        {props.observationsTable}
                    </div>
                    <div class={CHART} onMouseLeave={clearHoveredObservation}>
                        <canvas ref={obsChartRef} />
                    </div>
                    <GraphLegend forecast={false} />
                </div>
            ) : null}
            <div
                id="forecasts-graph"
                class={cn(
                    CARD,
                    "[grid-area:forecasts-graph]",
                    PANEL,
                    isViewShown("charts") ? undefined : "max-desktop:hidden",
                )}
                style={
                    HAS_WIND_OBSERVATIONS.value ? "" : "grid-column-start: 1"
                }
            >
                <div class="chart-heading mb-3.5 flex items-start justify-between gap-3">
                    <h2 class="m-0">
                        {t("weather.forecasts")}
                        <span class="date ml-[1ch] text-sm font-normal">
                            {formatDate(new Date())} {humanDayText(new Date())}
                        </span>
                    </h2>
                    <DataSource
                        class="ml-auto"
                        sources={[FORECAST_SOURCE.value]}
                    />
                    {props.forecastsTable}
                </div>
                <div
                    class={cn(CHART, freshness(STALE_FORECASTS.value))}
                    onMouseLeave={clearHoveredObservation}
                >
                    <canvas ref={foreChartRef} />
                </div>
                <GraphLegend forecast={true} />
            </div>
        </>
    );
}

function createHoverPlugin(
    signal: Signal<WeatherData[]>,
    reverse: boolean,
): Plugin {
    return {
        id: "hovered-compass",
        afterEvent(chart, { event, replay, inChartArea }) {
            // Updates and resizes replay old events, even after dismissal.
            if (replay || !inChartArea || event.type === "mouseout") {
                return;
            }

            // Chart.js queues mouse events until the next animation frame.
            if (
                event.native instanceof MouseEvent &&
                !chart.canvas.matches(":hover")
            ) {
                return;
            }

            // Chart.getElementsAtEventForMode() does the same, but its type
            // does not accept Chart.js events.
            const points = Interaction.modes.index(
                chart,
                event,
                { axis: "x", intersect: false },
                false,
            );

            const pointIndex = points[0]?.index;
            if (pointIndex === undefined) {
                return;
            }

            const index = reverse
                ? signal.value.length - pointIndex - 1
                : pointIndex;
            const observation = signal.value[index];
            if (observation) {
                HOVERED_OBSERVATION.value = observation;
            }
        },
    };
}
