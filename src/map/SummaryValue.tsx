import { cx } from "#app/shared/cx.ts";
import type { ComponentChildren } from "preact";

interface SummaryValueProps {
    class: string;
    legendClass?: string;
    icon?: ComponentChildren;
    label: string;
    tooltip: string;
    value: string;
}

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
        <span class={className}>
            <span class={cx("value-label line-legend", legendClass)}>
                {icon}
                <span class="summary-label">{label}</span>
            </span>
            <strong
                class="value-number font-semibold"
                tabindex={0}
                data-tooltip={tooltip}
            >
                {value}
            </strong>
        </span>
    );
}
