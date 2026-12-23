import { CloudCoverIcon, PieChart } from "#app/shared/icons.tsx";
import { isNullish } from "#app/shared/values.ts";

/**
 * Compact cloud-cover reading for the cloud card. Unlike the shaded squares in the
 * full forecast dialog, its weather symbols are deliberately stepped so a run
 * of hours can be scanned quickly.
 */
export function PercentageCloudCover(props: { percentage?: number }) {
    if (isNullish(props.percentage)) {
        return null;
    }

    return (
        <span class="PercentageCloudCover cloud-cover inline-flex items-center gap-[0.55ch]">
            <CloudCoverIcon percentage={props.percentage} size={24} />
            <span class="text">{props.percentage.toFixed(0)} %</span>
        </span>
    );
}

export function PercentagePie(props: { percentage?: number }) {
    if (isNullish(props.percentage)) {
        return null;
    }

    return (
        <span class="PercentagePie cloud-cover inline-flex">
            <PieChart class="mr-[1ch]" percentage={props.percentage} />
            <span class="text">{props.percentage.toFixed(0)} %</span>
        </span>
    );
}

/** Darker blue-grey shading indicates greater cloud cover. */
export function CloudCoverSquare(props: { percentage: number }) {
    const percentage = Math.max(0, Math.min(100, props.percentage));

    return (
        <span
            class="CloudCoverSquare cloud-cover cloud-cover-square absolute inset-0 flex items-center justify-center bg-[color-mix(in_srgb,var(--color-cloud-overcast)_var(--cloud-cover-percentage),var(--color-cloud-clear))] text-xs leading-none text-text tabular-nums"
            style={{
                "--cloud-cover-percentage": `${percentage}%`,
            }}
        >
            <span class="text">{props.percentage.toFixed(0)} %</span>
        </span>
    );
}
