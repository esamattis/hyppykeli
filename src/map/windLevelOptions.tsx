import { WindBarb, windBarbKnots } from "#app/map/WindBarb.tsx";
import { windReading } from "#app/map/windReading.tsx";
import type { getDisplayedWinds } from "#app/map/displayedWinds.ts";

type DisplayedWind = ReturnType<typeof getDisplayedWinds>[number];

/** The winds as choices for the toolbar's wind level selector. */
export function getWindLevelOptions(
    winds: DisplayedWind[],
    selectedId: DisplayedWind["id"],
) {
    return winds.map((wind) => {
        const reading = windReading(wind);
        return {
            id: wind.id,
            heightLabel: formatHeightLabel(wind),
            altitudeTooltip: wind.altitudeTooltip,
            label: wind.label,
            text: reading.text,
            speedLabel: reading.speedLabel,
            knots: windBarbKnots(wind.speed),
            arrow: reading.graphic,
            graphic: <WindBarb speed={wind.speed} direction={wind.direction} />,
            selected: wind.id === selectedId,
        };
    });
}

/** A compact label that can wrap a height range onto two lines. */
function formatHeightLabel(wind: DisplayedWind) {
    if (wind.id === "ground") {
        return "0 m";
    }

    return wind.label.replace(/^≈ /, "").replace("-", "–\n");
}
