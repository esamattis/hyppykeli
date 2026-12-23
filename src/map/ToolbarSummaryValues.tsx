import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import { SummaryValue } from "#app/map/SummaryValue.tsx";
import type { ComponentChildren } from "preact";

interface ToolbarSummaryValuesProps {
    jumperCount: number;
    jumpRunLengthMeters: number | null;
    openingDistances: (number | null)[];
    freefallDistances: (number | null)[];
    canopyDistances: (number | null)[];
    canopyReach: ComponentChildren;
    wingsuitReach: ComponentChildren;
}

function formatMeters(meters: number | null) {
    return meters === null ? "—" : `${Math.round(meters)} m`;
}

/** Distinct rounded distances retain their first occurrence in exit order. */
function formatDistances(distances: (number | null)[]) {
    return [...new Set(distances.map(formatMeters))].join(" / ") || "—";
}

export function ToolbarSummaryValues({
    jumperCount,
    jumpRunLengthMeters,
    openingDistances,
    freefallDistances,
    canopyDistances,
    canopyReach,
    wingsuitReach,
}: ToolbarSummaryValuesProps) {
    return (
        <div class="toolbar-summary-values flex min-w-0 flex-1 flex-wrap items-center gap-x-3.5 gap-y-1 text-2xs leading-[1.4] text-muted">
            <SummaryValue
                class="jump-run-summary"
                legendClass="jump-run-legend before:rounded-none before:bg-transparent before:bg-[repeating-linear-gradient(to_right,var(--map-direction-color,var(--color-map-direction))_0_4px,transparent_4px_7px)]"
                label={t("toolbar.jumpRunLength")}
                tooltip={t("toolbar.jumpRunLengthTooltip")}
                value={formatMeters(jumpRunLengthMeters)}
            />
            {jumperCount > 1 && (
                <SummaryValue
                    class="opening-distance-summary"
                    legendClass="separation-legend before:content-none"
                    icon={
                        <Icon
                            class="absolute start-0 top-1/2 -translate-y-1/2 text-map-drift"
                            name="separation"
                            size={12}
                        />
                    }
                    label={t("toolbar.openingDistances")}
                    tooltip={t("toolbar.openingDistancesTooltip")}
                    value={formatDistances(openingDistances)}
                />
            )}
            <span class="drift-summaries inline-flex shrink-0 items-center gap-2 whitespace-nowrap">
                <SummaryValue
                    class="jump-summary"
                    label={t("toolbar.freefallDrift")}
                    tooltip={t("toolbar.freefallDriftTooltip")}
                    value={formatDistances(freefallDistances)}
                />
                <SummaryValue
                    class="canopy-drift-summary"
                    legendClass="canopy-drift-legend before:h-px"
                    label={t("toolbar.canopyDrift")}
                    tooltip={t("toolbar.canopyDriftTooltip")}
                    value={formatDistances(canopyDistances)}
                />
            </span>
            {canopyReach} {wingsuitReach}
        </div>
    );
}
