import { cn } from "#app/shared/cn.ts";
import type { ComponentChildren } from "preact";

interface SummaryValueProps {
    class: string;
    legendClass?: string;
    icon?: ComponentChildren;
    label: string;
    tooltip: string;
    value: string;
}

/** A 12px line sample before the label. Only the sample shows on narrow maps. */
const LEGEND = cn(
    "value-label line-legend relative inline-block pl-[calc(12px+--spacing(1))] whitespace-nowrap @max-[700px]/dropzone-map:size-3 @max-[700px]/dropzone-map:flex-none @max-[700px]/dropzone-map:basis-3 @max-[700px]/dropzone-map:pl-0",
    "before:absolute before:start-0 before:top-1/2 before:h-[3px] before:w-3 before:-translate-y-1/2 before:rounded-[3px] before:bg-map-drift",
);

/** A legend label and its value in the toolbar summary. */
export function SummaryValue({
    class: className,
    legendClass,
    icon,
    label,
    tooltip,
    value,
}: SummaryValueProps) {
    return (
        <span
            class={cn(
                "inline-flex shrink-0 items-center gap-1 whitespace-nowrap",
                className,
            )}
        >
            <span class={cn(LEGEND, legendClass)}>
                {icon}
                <span class="summary-label @max-[700px]/dropzone-map:sr-only">
                    {label}
                </span>
            </span>
            <strong
                class="value-number font-semibold text-text tabular-nums"
                tabindex={0}
                data-tooltip={tooltip}
            >
                {value}
            </strong>
        </span>
    );
}
