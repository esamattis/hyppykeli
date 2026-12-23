export function roundForecastAltitude(height: number) {
    return Math.round(height / 500) * 500;
}

export function formatForecastAltitude(height: number) {
    return `${roundForecastAltitude(height)} m`;
}

export function formatExactAltitude(height: number) {
    return `${Math.round(height)} m`;
}
