import "./WeatherTables.css";
import { Button } from "#app/shared/Button.tsx";
import { Dialog } from "#app/shared/Dialog.tsx";
import { Help } from "#app/shared/Help.tsx";
import { formatClock } from "#app/shared/dates.ts";
import { Icon, WindArrow } from "#app/shared/icons.tsx";
import { isNullish } from "#app/shared/values.ts";
import { t } from "#app/i18n/index.ts";
import { PercentagePie } from "#app/weather/CloudIndicators.tsx";
import { formatWindSpeed, getWarningLevel } from "#app/weather/calculations.ts";
import { useRef } from "preact/hooks";
import type { WeatherData } from "#app/weather/types.ts";
import type { Signal } from "@preact/signals";
import type { ComponentType, ComponentChildren } from "preact";

export function ObservationTHead() {
    return (
        <tr>
            <th class="text-rem-0-75">{t("weather.clock")}</th>
            <th class="text-rem-0-75">{t("weather.gust")}</th>
            <th class="text-rem-0-75">{t("weather.wind")}</th>
            <th class="text-rem-0-75">{t("weather.direction")}</th>
            <th class="text-rem-0-75">{t("weather.temperature")}</th>
        </tr>
    );
}

export function ObservationRows(props: { data: WeatherData[] }) {
    return props.data.map((point) => {
        return (
            <tr>
                <td title={point.time.toString()}>{formatClock(point.time)}</td>
                <td class={getWarningLevel(point.gust ?? 0)}>
                    {formatWindSpeed(point.gust, 1)}
                </td>
                <td>{formatWindSpeed(point.speed)}</td>
                <td>
                    <WindDirection direction={point.direction} />
                </td>
                <td>{point.temperature?.toFixed(1)} °C</td>
            </tr>
        );
    });
}

export function ForecastTHead() {
    return (
        <tr>
            <th class="text-rem-0-75">{t("weather.clock")}</th>
            <th class="text-rem-0-75">{t("weather.gust")}</th>
            <th class="text-rem-0-75">{t("weather.wind")}</th>
            <th class="text-rem-0-75">{t("weather.direction")}</th>
            <th class="text-rem-0-75">
                {t("weather.rain")}
                <Help>
                    <p>{t("weather.rainHelp")}</p>
                </Help>
            </th>
            <th class="text-rem-0-75">{t("weather.temperature")}</th>
        </tr>
    );
}

export function ForecastRows(props: { data: WeatherData[] }) {
    return props.data.map((point) => {
        return (
            <tr class="forecast-row">
                <td title={point.time.toString()}>{formatClock(point.time)}</td>
                <td class={getWarningLevel(point.gust ?? 0)}>
                    {formatWindSpeed(point.gust)}
                </td>
                <td>{formatWindSpeed(point.speed)}</td>
                <td>
                    <WindDirection direction={point.direction} />
                </td>
                <td>
                    <PercentagePie percentage={point.rain} />
                </td>
                <td>{point.temperature?.toFixed(1)} °C</td>
            </tr>
        );
    });
}

export function WindDirection(props: {
    direction: number | undefined;
    value?: boolean;
}) {
    if (isNullish(props.direction)) {
        return null;
    }

    return (
        <span class="WindDirection">
            {props.value !== false ? (
                <span class="direction-value">
                    {props.direction.toFixed(0)}°
                </span>
            ) : null}
            <span
                class="direction text-em-0-8"
                style={{
                    visibility: props.direction !== -1 ? "visible" : "hidden",
                }}
            >
                <WindArrow direction={props.direction} size={20} />
            </span>
        </span>
    );
}

export function DataTable(props: {
    data: Signal<WeatherData[]>;
    Rows: ComponentType<{ data: WeatherData[] }>;
    thead: ComponentChildren;
}) {
    return (
        <table class="DataTable weather-table text-rem-0-85">
            <thead>{props.thead}</thead>
            <tbody>
                <props.Rows data={props.data.value} />
            </tbody>
        </table>
    );
}

export function TableDialog(props: {
    id: string;
    title: string;
    onOpen?: () => void;
    children: ComponentChildren;
}) {
    const ref = useRef<HTMLDialogElement>(null);

    return (
        <>
            <Button
                class="TableDialog table-button"
                type="button"
                aria-label={t("common.asTable", props.title)}
                aria-haspopup="dialog"
                aria-controls={props.id}
                data-tooltip={t("common.asTable", props.title)}
                onClick={() => {
                    ref.current?.showModal();
                    props.onOpen?.();
                }}
            >
                <Icon name="table" size={24} />
            </Button>
            <Dialog
                class="TableDialog"
                dialogRef={ref}
                id={props.id}
                labelledBy={`${props.id}-title`}
            >
                <div class="dialog-heading">
                    <h2 id={`${props.id}-title`}>{props.title}</h2>
                </div>
                <div class="TableDialog-end">{props.children}</div>
            </Dialog>
        </>
    );
}
