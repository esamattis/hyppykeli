import "./Graph.css";
import { formatClock, formatDate, humanDayText } from "#app/shared/dates.ts";
import { RESOLVED_THEME } from "#app/state/theme.ts";
import { getTheme } from "#app/styles/tokens.ts";
import { t } from "#app/i18n/index.ts";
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
    LineController,
    LineElement,
    LinearScale,
    PointElement,
    Tooltip,
} from "chart.js";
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

function updateCharts(obs: Chart | null, fore: Chart | null) {
    const theme = getTheme();
    const maxWind = [...OBSERVATIONS.value, ...FORECASTS.value].reduce(
        (max, point) => Math.max(max, point.gust ?? 0, point.speed ?? 0),
        11,
    );
    const yMax = Math.ceil(maxWind / 2) * 2;
    for (const chart of [obs, fore]) {
        if (chart) {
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
    }
    const shared = {
        spanGaps: true,
        borderJoinStyle: "round",
        pointRadius: 0,
        borderWidth: 2,
        pointHoverRadius: 10,
    };

    const createWarningLines = (data: WeatherData[]) => [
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

    if (obs) {
        obs.data.labels = OBSERVATIONS.value
            .map((point) => formatClock(point.time))
            .reverse();

        obs.data.datasets = [
            {
                ...shared,
                label: t("weather.gustUnit"),
                data: OBSERVATIONS.value.map((obs) => obs.gust ?? 0).reverse(),
                borderColor: theme.primary,
            },
            {
                ...shared,
                label: t("weather.windUnit"),
                data: OBSERVATIONS.value.map((obs) => obs.speed ?? 0).reverse(),
                borderColor: theme.sky,
            },
            ...createWarningLines(OBSERVATIONS.value),
        ];
        // "none" disables the update animation.
        // It is too flashy when the array is fully replaced.
        obs.update("none");
    }

    if (fore) {
        fore.data.labels = FORECASTS.value.map((point) =>
            formatClock(point.time),
        );
        fore.data.datasets = [
            {
                ...shared,
                label: t("weather.gustForecastUnit"),
                data: FORECASTS.value.map((obs) => obs.gust ?? 0),
                borderColor: theme.primary,
                cubicInterpolationMode: "monotone",
                borderDash: [5, 5],
                borderWidth: 5,
            },
            {
                ...shared,
                label: t("weather.windUnit"),
                data: FORECASTS.value.map((obs) => obs.speed ?? 0),
                borderColor: theme.sky,
                cubicInterpolationMode: "monotone",
                borderDash: [5, 5],
                borderWidth: 5,
            },
            ...createWarningLines(FORECASTS.value),
        ];

        fore.update("none");
    }
}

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
        <div class="GraphLegend chart-legend mt-2">
            {labels.map(([label, color], index) => (
                <span
                    class={`legend-item text-rem-0-75 font-normal ${forecast && index < 2 ? "forecast" : ""}`}
                >
                    <span
                        class="legend-swatch"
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

        const unsubsribe = effect(() => {
            // Canvas colors need an explicit update when appearance changes.
            RESOLVED_THEME.value;
            updateCharts(obsChart, foreChart);
        });

        return () => {
            unsubsribe();
            obsChart?.destroy();
            foreChart?.destroy();
        };
    }, [HAS_WIND_OBSERVATIONS.value]);

    const onMouseLeaveObs = () => {
        HOVERED_OBSERVATION.value = undefined;
    };

    return (
        <>
            {HAS_WIND_OBSERVATIONS.value ? (
                <div id="observations-graph" class="Graph p-panel">
                    <div class="chart-heading mb-3.5">
                        <h2>
                            {t("weather.observations")}
                            <span class="date text-em-0-7 font-normal">
                                {formatDate(new Date())}
                            </span>
                        </h2>
                        <DataSource sources={[OBSERVATION_SOURCE.value]} />
                        {props.observationsTable}
                    </div>
                    <div class="chart" onMouseLeave={onMouseLeaveObs}>
                        <canvas ref={obsChartRef} />
                    </div>
                    <GraphLegend forecast={false} />
                </div>
            ) : null}
            <div
                id="forecasts-graph"
                class="Graph p-panel"
                style={
                    HAS_WIND_OBSERVATIONS.value ? "" : "grid-column-start: 1"
                }
            >
                <div class="chart-heading mb-3.5">
                    <h2>
                        {t("weather.forecasts")}
                        <span class="date text-em-0-7 font-normal">
                            {formatDate(new Date())} {humanDayText(new Date())}
                        </span>
                    </h2>
                    <DataSource sources={[FORECAST_SOURCE.value]} />
                    {props.forecastsTable}
                </div>
                <div
                    class={
                        STALE_FORECASTS.value ? "chart stale" : "chart fresh"
                    }
                    onMouseLeave={onMouseLeaveObs}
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
            if (replay || !inChartArea || event.type === "mouseout") return;
            // Chart.js queues mouse events until the next animation frame.
            if (
                event.native instanceof MouseEvent &&
                !chart.canvas.matches(":hover")
            )
                return;
            const points = chart.getElementsAtEventForMode(
                // Chart.js converts its own event type here, but types it as DOM.
                event as unknown as Event,
                "index",
                {
                    axis: "x",
                    intersect: false,
                },
                false,
            );

            let index = points[0]?.index;
            if (index !== undefined) {
                if (reverse) {
                    index = signal.value.length - index - 1;
                }

                const obs = signal.value[index];
                if (obs) {
                    HOVERED_OBSERVATION.value = obs;
                }
            }
        },
    };
}
