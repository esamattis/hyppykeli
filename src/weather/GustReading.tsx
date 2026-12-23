import { cn } from "#app/shared/cn.ts";
import { gustWarningClass } from "#app/weather/warningColors.ts";
import { LATEST_OBSERVATION } from "#app/weather/state.ts";

export function GustReading() {
    const gust = LATEST_OBSERVATION.value?.gust;
    return (
        <span class="GustReading">
            <span
                class={cn(
                    "latest-value latest-gust flex items-baseline gap-1 text-reading font-heading whitespace-nowrap tabular-nums",
                    gustWarningClass(gust),
                )}
            >
                {gust?.toFixed(0) ?? "-"}
                <span class="unit text-[0.65em] font-normal">m/s</span>
            </span>
        </span>
    );
}
