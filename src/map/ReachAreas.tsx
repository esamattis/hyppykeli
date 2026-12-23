import { cn } from "#app/shared/cn.ts";
import { getWingsuitCanopyReach } from "#app/map/wingsuit.ts";
import { getCanopyReach } from "#app/map/canopy.ts";
import { driftCoordinates } from "#app/map/freefall.ts";
import { getTheme } from "#app/styles/tokens.ts";
import { t } from "#app/i18n/index.ts";
import { circle, layerGroup } from "leaflet";
import { useEffect, useMemo } from "preact/hooks";
import type {
    Map as LeafletMap,
    LatLngLiteral,
    Circle,
    LayerGroup,
} from "leaflet";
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

interface ReachArea {
    height: number;
    reach: ReturnType<typeof getCanopyReach>;
}

interface ReachLayers {
    group: LayerGroup;
    circles: Map<number, Circle>;
}

const REACH_KINDS = {
    canopy: {
        summaryClass:
            "canopy-reach-summary [--reach-color:var(--color-map-canopy-reach)]",
        color: "mapCanopyReach",
        help: "map.canopyReachHelp",
        label: "map.canopyReachLabel",
        unavailable: "map.canopyReachUnavailable",
    },
    wingsuit: {
        summaryClass:
            "wingsuit-reach-summary [--reach-color:var(--color-map-wingsuit-reach)]",
        color: "mapWingsuitReach",
        help: "map.wingsuitReachHelp",
        label: "map.wingsuitReachLabel",
        unavailable: "map.wingsuitReachUnavailable",
    },
} as const;

type ReachKind = keyof typeof REACH_KINDS;

/** Move, create and remove circles so that they match the reachable areas. */
function updateCircles(
    layers: ReachLayers,
    areas: ReachArea[],
    target: LatLngLiteral | null,
    kind: ReachKind,
    color: string,
) {
    const activeHeights = new Set<number>();
    for (const { height, reach } of areas) {
        if (!target || !reach) {
            continue;
        }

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
            .setStyle({ color, fillColor: color })
            .addTo(layers.group)
            .bringToBack();
    }

    for (const [height, area] of layers.circles) {
        if (activeHeights.has(height)) {
            continue;
        }

        layers.group.removeLayer(area);
        layers.circles.delete(height);
    }
}

function ReachSummary({
    kind,
    areas,
}: {
    kind: ReachKind;
    areas: ReachArea[];
}) {
    const text = REACH_KINDS[kind];

    const radii = areas.flatMap(({ reach }) =>
        reach ? [`${Math.round(reach.radius)} m`] : [],
    );

    const available = radii.length > 0;
    const label = available ? t(text.label, "").trim() : t(text.unavailable);
    const value = available ? [...new Set(radii)].join(" / ") : "—";

    return (
        <span
            class={cn(
                "ReachAreas inline-flex shrink-0 items-center gap-1 whitespace-nowrap",
                "before:size-[0.75em] before:shrink-0 before:rounded-full before:border before:border-dashed before:border-(--reach-color) before:bg-[color-mix(in_srgb,var(--reach-color)_15%,transparent)]",
                text.summaryClass,
            )}
            tabindex={0}
            data-tooltip={t(text.help)}
        >
            <span class="summary-label @max-[700px]/dropzone-map:sr-only">
                {label}
            </span>
            <span
                class={cn(
                    "value-number text-text tabular-nums",
                    // The label already says it, when there is room for it.
                    !available &&
                        "unavailable-value hidden @max-[700px]/dropzone-map:inline",
                )}
            >
                {value}
            </span>
        </span>
    );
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
        (): ReachLayers => ({
            group: layerGroup(),
            circles: new Map<number, Circle>(),
        }),
        [map],
    );

    useEffect(() => {
        if (!map) {
            return;
        }

        layers.group.addTo(map);

        return () => {
            layers.group.remove();
        };
    }, [map, layers]);

    useEffect(() => {
        if (!map) {
            return;
        }

        const theme = getTheme(map.getContainer());
        const color = theme[REACH_KINDS[kind].color];
        updateCircles(layers, areas, target, kind, color);
    }, [map, layers, target?.lat, target?.lng, areas, satellite]);
    if (!target) {
        return null;
    }

    return <ReachSummary kind={kind} areas={areas} />;
}
