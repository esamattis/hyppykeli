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
        <div class="toolbar-summary-values text-rem-0-65">
            <SummaryValue
                class="jump-run-summary"
                legendClass="jump-run-legend"
                label={t("toolbar.jumpRunLength")}
                tooltip={t("toolbar.jumpRunLengthTooltip")}
                value={formatMeters(jumpRunLengthMeters)}
            />
            {jumperCount > 1 && (
                <SummaryValue
                    class="opening-distance-summary"
                    legendClass="separation-legend"
                    icon={<Icon name="separation" size={12} />}
                    label={t("toolbar.openingDistances")}
                    tooltip={t("toolbar.openingDistancesTooltip")}
                    value={formatDistances(openingDistances)}
                />
            )}
            <span class="drift-summaries">
                <SummaryValue
                    class="jump-summary"
                    label={t("toolbar.freefallDrift")}
                    tooltip={t("toolbar.freefallDriftTooltip")}
                    value={formatDistances(freefallDistances)}
                />
                <SummaryValue
                    class="canopy-drift-summary"
                    legendClass="canopy-drift-legend"
                    label={t("toolbar.canopyDrift")}
                    tooltip={t("toolbar.canopyDriftTooltip")}
                    value={formatDistances(canopyDistances)}
                />
            </span>
            {canopyReach} {wingsuitReach}
        </div>
    );
}
