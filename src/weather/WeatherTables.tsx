import { cn } from "#app/shared/cn.ts";
import { Button } from "#app/shared/Button.tsx";
import { Dialog } from "#app/shared/Dialog.tsx";
import { Help } from "#app/shared/Help.tsx";
import { formatClock } from "#app/shared/dates.ts";
import { Icon, WindArrow } from "#app/shared/icons.tsx";
import { isNullish } from "#app/shared/values.ts";
import { t } from "#app/i18n/index.ts";
import { PercentagePie } from "#app/weather/CloudIndicators.tsx";
import { formatWindSpeed } from "#app/weather/calculations.ts";
import { gustWarningClass } from "#app/weather/warningColors.ts";
import { useRef } from "preact/hooks";
import type { WeatherData } from "#app/weather/types.ts";
import type { Signal } from "@preact/signals";
import type { ComponentType, ComponentChildren } from "preact";

/** The first column stays visible when the table scrolls sideways. */
const FIRST_COLUMN = "first:sticky first:left-0 first:z-10 first:w-[5ch]";

function HeadCell({ children }: { children?: ComponentChildren }) {
    return (
        <th
            class={cn(
                "w-[8ch] border-b border-border bg-surface-soft p-1 text-left text-xs whitespace-nowrap text-muted",
                FIRST_COLUMN,
            )}
        >
            {children}
        </th>
    );
}

function DataCell({
    title,
    class: className,
    children,
}: {
    title?: string;
    class?: string;
    children?: ComponentChildren;
}) {
    return (
        <td
            title={title}
            class={cn(
                "border-b border-border bg-surface p-1 whitespace-nowrap group-hover/row:bg-surface-hover",
                FIRST_COLUMN,
                className,
            )}
        >
            {children}
        </td>
    );
}

export function ObservationTHead() {
    return (
        <tr>
            <HeadCell>{t("weather.clock")}</HeadCell>
            <HeadCell>{t("weather.gust")}</HeadCell>
            <HeadCell>{t("weather.wind")}</HeadCell>
            <HeadCell>{t("weather.direction")}</HeadCell>
            <HeadCell>{t("weather.temperature")}</HeadCell>
        </tr>
    );
}

export function ObservationRows(props: { data: WeatherData[] }) {
    return props.data.map((point) => {
        return (
            <tr class="group/row">
                <DataCell title={point.time.toString()}>
                    {formatClock(point.time)}
                </DataCell>
                <DataCell class={gustWarningClass(point.gust)}>
                    {formatWindSpeed(point.gust, 1)}
                </DataCell>
                <DataCell>{formatWindSpeed(point.speed)}</DataCell>
                <DataCell>
                    <WindDirection direction={point.direction} />
                </DataCell>
                <DataCell>{point.temperature?.toFixed(1)} °C</DataCell>
            </tr>
        );
    });
}

export function ForecastTHead() {
    return (
        <tr>
            <HeadCell>{t("weather.clock")}</HeadCell>
            <HeadCell>{t("weather.gust")}</HeadCell>
            <HeadCell>{t("weather.wind")}</HeadCell>
            <HeadCell>{t("weather.direction")}</HeadCell>
            <HeadCell>
                {t("weather.rain")}
                <Help>
                    <p>{t("weather.rainHelp")}</p>
                </Help>
            </HeadCell>
            <HeadCell>{t("weather.temperature")}</HeadCell>
        </tr>
    );
}

export function ForecastRows(props: { data: WeatherData[] }) {
    return props.data.map((point) => {
        return (
            <tr class="forecast-row group/row">
                <DataCell title={point.time.toString()}>
                    {formatClock(point.time)}
                </DataCell>
                <DataCell class={gustWarningClass(point.gust)}>
                    {formatWindSpeed(point.gust)}
                </DataCell>
                <DataCell>{formatWindSpeed(point.speed)}</DataCell>
                <DataCell>
                    <WindDirection direction={point.direction} />
                </DataCell>
                <DataCell>
                    <PercentagePie percentage={point.rain} />
                </DataCell>
                <DataCell>{point.temperature?.toFixed(1)} °C</DataCell>
            </tr>
        );
    });
}

export function WindDirection(props: {
    direction: number | undefined;
    /** Let the value take only the width it needs, outside table columns. */
    fitValue?: boolean;
}) {
    if (isNullish(props.direction)) {
        return null;
    }

    return (
        <span class="WindDirection inline-flex items-center gap-1 align-middle">
            <span
                class={cn(
                    "direction-value inline-block w-[4ch]",
                    props.fitValue && "w-auto",
                )}
            >
                {props.direction.toFixed(0)}°
            </span>
            <span
                class="direction inline-flex size-5 shrink-0 items-center justify-center text-[0.8em]"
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
        <table class="DataTable weather-table w-full table-fixed border-collapse text-sm leading-[1.3]">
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
                class="TableDialog table-button inline-flex size-10 shrink-0 items-center justify-center border-0 bg-transparent p-2 hover:bg-transparent"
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
                class={cn(
                    "TableDialog max-h-[calc(100dvh-24px)] w-[1100px] max-[600px]:max-w-[calc(100vw-12px)] max-[600px]:p-3",
                    // The close button sits on the heading row of a narrow dialog.
                    "max-[600px]:[&_.dialog-close]:right-0 max-[600px]:[&>.dialog-controls]:top-0 max-[600px]:[&>.dialog-controls]:my-0",
                )}
                dialogRef={ref}
                id={props.id}
                labelledBy={`${props.id}-title`}
            >
                <div class="dialog-heading mb-4 max-[600px]:min-h-10 max-[600px]:pr-11">
                    <h2 class="m-0" id={`${props.id}-title`}>
                        {props.title}
                    </h2>
                </div>
                <div>{props.children}</div>
            </Dialog>
        </>
    );
}
