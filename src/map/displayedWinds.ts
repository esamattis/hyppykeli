import { getWindLevelsInRange } from "#app/map/freefall.ts";
import { isFiniteNumber } from "#app/map/mapState.ts";
import type { getMapWindData } from "#app/map/windData.ts";
import type { MapWindLevel } from "#app/map/types.ts";

type MapWindData = Pick<
    ReturnType<typeof getMapWindData>,
    "winds" | "freefallWinds" | "canopyWinds" | "ground"
>;

/** The average wind and the levels that affect the current jump. */
export function getDisplayedWinds(
    { winds, freefallWinds, canopyWinds, ground }: MapWindData,
    openingHeights: number[],
    exitHeight: number,
) {
    const usedHeights = new Set(
        [
            ...getWindLevelsInRange(
                freefallWinds,
                Math.min(...openingHeights),
                exitHeight,
            ),
            ...getWindLevelsInRange(
                canopyWinds,
                0,
                Math.max(...openingHeights),
            ),
        ].map((wind) => wind.height),
    );
    const hasGroundObservation =
        ground?.speed != null &&
        Number.isFinite(ground.speed) &&
        ground.speed >= 0;
    const hasZeroForecastWind = freefallWinds.some(
        (wind) => usedHeights.has(wind.height) && wind.label === "≈ 0 m",
    );
    return winds.filter(
        (wind) =>
            wind.id === "average" ||
            (wind.id === "ground"
                ? usedHeights.has(0) &&
                  (hasGroundObservation || !hasZeroForecastWind)
                : freefallWinds.some(
                      (level) =>
                          level === wind &&
                          usedHeights.has(level.height) &&
                          // Prefer observations for the displayed 0 m level.
                          (!hasGroundObservation || wind.label !== "≈ 0 m"),
                  )),
    );
}

/** Direction in degrees below 360, or null when the wind cannot be aimed at. */
export function getAimableDirection({ speed, direction }: MapWindLevel) {
    return speed !== null &&
        isFiniteNumber(speed) &&
        speed > 0 &&
        direction !== null &&
        isFiniteNumber(direction) &&
        direction >= 0 &&
        direction <= 360
        ? direction % 360
        : null;
}
