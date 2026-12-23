import "./ReachAreas.css";
import { getWingsuitCanopyReach } from "#app/map/wingsuit.ts";
import { getCanopyReach } from "#app/map/canopy.ts";
import { driftCoordinates } from "#app/map/freefall.ts";
import { getTheme } from "#app/styles/tokens.ts";
import { t } from "#app/i18n/index.ts";
import { circle, layerGroup } from "leaflet";
import { useEffect, useMemo } from "preact/hooks";
import type { Map as LeafletMap, LatLngLiteral, Circle } from "leaflet";
import type { WindAtHeight, JumpRunSettings } from "#app/map/types.ts";

interface ReachAreasProps {
    kind?: "canopy" | "wingsuit";
    map: LeafletMap | null;
    target: LatLngLiteral | null;
    winds: WindAtHeight[];
    openingHeights: number[];
    settings: JumpRunSettings;
    satellite: boolean;
}

export function ReachAreas({
    kind = "canopy",
    map,
    target,
    winds,
    openingHeights,
    settings,
    satellite,
}: ReachAreasProps) {
    const wingsuit = kind === "wingsuit";
    const ratio = wingsuit
        ? settings.wingsuitGlideRatio
        : settings.canopyGlideRatio;
    const rate = wingsuit
        ? settings.wingsuitDescentRateMps
        : settings.canopyDescentRateMps;
    const key = JSON.stringify([
        winds,
        openingHeights,
        kind,
        settings.exitHeight,
        ratio,
        rate,
        settings.canopyGlideRatio,
        settings.canopyDescentRateMps,
    ]);
    const areas = useMemo(
        () =>
            [...new Set(openingHeights)].map((height) => ({
                height,
                reach: wingsuit
                    ? getWingsuitCanopyReach(winds, height, settings)
                    : getCanopyReach(winds, height, ratio, rate),
            })),
        [key],
    );
    const layers = useMemo(
        () => ({
            group: layerGroup(),
            circles: new Map() as Map<number, Circle>,
        }),
        [map],
    );
    useEffect(() => {
        if (!map) return;
        layers.group.addTo(map);
        return () => {
            layers.group.remove();
        };
    }, [map, layers]);
    useEffect(() => {
        if (!map) return;
        const theme = getTheme(map.getContainer());
        const activeHeights = new Set();
        for (const { height, reach } of areas) {
            if (!target || !reach) continue;
            activeHeights.add(height);
            const center = driftCoordinates(target, { height: 0, ...reach });
            const area =
                layers.circles.get(height) ??
                circle(center, {
                    radius: reach.radius,
                    weight: 2,
                    dashArray: "6 4",
                    fillOpacity: 0.07,
                    interactive: false,
                    className: `${kind}-reach-area`,
                });
            layers.circles.set(height, area);
            area.setLatLng(center)
                .setRadius(reach.radius)
                .setStyle({
                    color: wingsuit
                        ? theme.mapWingsuitReach
                        : theme.mapCanopyReach,
                    fillColor: wingsuit
                        ? theme.mapWingsuitReach
                        : theme.mapCanopyReach,
                })
                .addTo(layers.group)
                .bringToBack();
        }
        for (const [height, area] of layers.circles) {
            if (activeHeights.has(height)) continue;
            layers.group.removeLayer(area);
            layers.circles.delete(height);
        }
    }, [map, layers, target?.lat, target?.lng, areas, satellite]);
    if (!target) return null;
    const available = areas.filter(({ reach }) => reach);
    return (
        <span
            class={`ReachAreas ${kind}-reach-summary`}
            tabindex={0}
            data-tooltip={t(
                wingsuit ? "map.wingsuitReachHelp" : "map.canopyReachHelp",
            )}
        >
            <span class="summary-label">
                {available.length
                    ? t(
                          wingsuit
                              ? "map.wingsuitReachLabel"
                              : "map.canopyReachLabel",
                          "",
                      ).trim()
                    : t(
                          wingsuit
                              ? "map.wingsuitReachUnavailable"
                              : "map.canopyReachUnavailable",
                      )}
            </span>
            <span
                class={`value-number${available.length ? "" : " unavailable-value"}`}
            >
                {available.length
                    ? [
                          ...new Set(
                              available.map(
                                  ({ reach }) =>
                                      `${Math.round(reach?.radius ?? 0)} m`,
                              ),
                          ),
                      ].join(" / ")
                    : "—"}
            </span>
        </span>
    );
}
