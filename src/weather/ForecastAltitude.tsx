import {
    formatExactAltitude,
    formatForecastAltitude,
} from "#app/weather/altitudes.ts";

interface ForecastAltitudeProps {
    height: number;
    reference: string;
    approximate?: boolean;
}

export function ForecastAltitude({
    height,
    reference,
    approximate = false,
}: ForecastAltitudeProps) {
    return (
        <span
            tabindex={0}
            data-tooltip={`${reference}: ${formatExactAltitude(height)}`}
        >
            {approximate ? "≈ " : ""}
            {formatForecastAltitude(height)}
        </span>
    );
}
