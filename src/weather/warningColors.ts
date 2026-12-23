import { getWarningLevel } from "#app/weather/calculations.ts";

const COLORS = {
    ok: "text-success",
    warning: "text-warning",
    danger: "text-danger",
};

/** The warning level of a gust as a class, with the matching text color. */
export function gustWarningClass(gust: number | undefined) {
    const level = getWarningLevel(gust ?? 0);
    return `${level} ${COLORS[level]}`;
}
