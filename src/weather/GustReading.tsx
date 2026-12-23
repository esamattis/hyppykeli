import "./GustReading.css";
import { getWarningLevel } from "#app/weather/calculations.ts";
import { LATEST_OBSERVATION } from "#app/weather/state.ts";

export function GustReading() {
    const gust = LATEST_OBSERVATION.value?.gust;
    return (
        <span class="GustReading">
            <span
                class={
                    "latest-value text-reading font-heading latest-gust " +
                    getWarningLevel(gust ?? 0)
                }
            >
                {gust?.toFixed(0) ?? "-"}
                <span class="unit text-em-0-65 font-normal">m/s</span>
            </span>
        </span>
    );
}
