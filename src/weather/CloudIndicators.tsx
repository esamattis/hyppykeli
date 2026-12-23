import "./CloudIndicators.css";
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
        <span class="PercentageCloudCover cloud-cover">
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
        <span class="PercentagePie cloud-cover">
            <PieChart percentage={props.percentage} />
            <span class="text">{props.percentage.toFixed(0)} %</span>
        </span>
    );
}

export function CloudCoverSquare(props: { percentage: number }) {
    const percentage = Math.max(0, Math.min(100, props.percentage));

    return (
        <span
            class="CloudCoverSquare cloud-cover cloud-cover-square text-rem-0-7"
            style={{
                "--cloud-cover-percentage": `${percentage}%`,
            }}
        >
            <span class="text">{props.percentage.toFixed(0)} %</span>
        </span>
    );
}
