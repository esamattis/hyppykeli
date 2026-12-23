import { CANOPY_PATTERN_HEIGHT, getCanopyDrift } from "#app/map/canopy.ts";
import { driftCoordinates } from "#app/map/freefall.ts";
import { DEFAULT_JUMPER } from "#app/map/useJumpRunState.ts";
import { toRadians } from "#app/shared/angles.ts";
import {
    circleMarker,
    divIcon,
    latLng,
    layerGroup,
    marker,
    point,
    polyline,
} from "leaflet";
import type {
    JumpRunCalculation,
    JumpRunJumper,
    JumpRunSettings,
    WindAtHeight,
} from "#app/map/types.ts";
import type { getTheme } from "#app/styles/tokens.ts";
import type {
    CircleMarker,
    LatLng,
    LatLngExpression,
    LatLngLiteral,
    LayerGroup,
    Map as LeafletMap,
    Polyline,
} from "leaflet";

type Theme = ReturnType<typeof getTheme>;

export type RunLayers = ReturnType<typeof createRunLayers>;
export type DriftLayers = ReturnType<typeof createDriftLayers>;

/** The run line and the exit markers. */
export function createRunLayers(color: string) {
    const markers: CircleMarker[] = [];

    return {
        group: layerGroup(),
        line: polyline([], {
            color,
            weight: 3,
            dashArray: "8 6",
            interactive: false,
            className: "jump-run-line",
        }),
        markers,
    };
}

/** The drift paths and the landing point. */
export function createDriftLayers() {
    const freefall: Polyline[] = [];
    const canopy: Polyline[] = [];

    return {
        group: layerGroup(),
        landing: marker([0, 0], {
            icon: divIcon({
                className: "calculated-landing-marker",
                html: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5L19 19M19 5L5 19"/></svg>',
                iconSize: [24, 24],
                iconAnchor: [12, 12],
            }),
            interactive: false,
            keyboard: false,
        }),
        freefall,
        canopy,
    };
}

export function updateLandingMarker(
    { group, landing }: DriftLayers,
    target: LatLngLiteral | null,
) {
    if (target) {
        landing.setLatLng(target).addTo(group);
    } else {
        group.removeLayer(landing);
    }
}

export function clearRunLayers({ group, markers }: RunLayers) {
    group.clearLayers();
    markers.length = 0;
}

/**
 * Extend the run line beyond the viewport in both directions, including after
 * panning away from the exit point. The line does not depend on jumper spacing.
 * Returns a function that stops following the map view.
 */
export function followRunLine(
    leafletMap: LeafletMap,
    line: Polyline,
    runStart: LatLngLiteral,
    bearing: number,
) {
    const updateLine = () => {
        const start = leafletMap.project(runStart);
        const radians = toRadians(bearing);
        const direction = point(Math.sin(radians), -Math.cos(radians));
        const size = leafletMap.getSize();
        const center = leafletMap.project(leafletMap.getCenter());
        const length = start.distanceTo(center) + Math.hypot(size.x, size.y);
        const offset = direction.multiplyBy(length);

        line.setLatLngs([
            leafletMap.unproject(start.subtract(offset)),
            leafletMap.unproject(start.add(offset)),
        ]);
    };

    updateLine();
    leafletMap.on("moveend zoomend resize", updateLine);

    return () => {
        leafletMap.off("moveend zoomend resize", updateLine);
    };
}

/** Draw one marker per exit, highlighting the first and last jumpers. */
export function updateExitMarkers(
    { group, markers }: RunLayers,
    jumperStarts: LatLng[],
    jumperCount: number,
    theme: Theme,
) {
    jumperStarts.forEach((start, index) => {
        const options = exitMarkerOptions(index, jumperCount, theme);
        const exitMarker = markers[index] ?? circleMarker(start, options);
        markers[index] = exitMarker;
        exitMarker.setLatLng(start).setStyle(options).addTo(group);
    });

    for (const removed of markers.splice(jumperStarts.length)) {
        group.removeLayer(removed);
    }
}

function exitMarkerOptions(index: number, jumperCount: number, theme: Theme) {
    const isEndpoint = index === 0 || index === jumperCount - 1;
    const color = exitColor(index, jumperCount, theme);

    return {
        radius: isEndpoint ? 7 : 5,
        color: isEndpoint ? theme.mapOutline : color,
        fillColor: isEndpoint ? color : theme.mapOutline,
        fillOpacity: 1,
        weight: 3,
        interactive: false,
        className: "jump-run-jumper",
    };
}

function exitColor(index: number, jumperCount: number, theme: Theme) {
    if (index === 0) {
        return theme.mapFirstJumper;
    }

    if (index === jumperCount - 1) {
        return theme.mapLastJumper;
    }

    return theme.mapDirection;
}

/**
 * Draw each jumper's freefall and canopy paths.
 * Returns whether any freefall path could not be calculated.
 */
export function updateDriftPaths(
    { group, freefall, canopy }: DriftLayers,
    {
        jumperStarts,
        jumpers,
        calculation,
        jumpRunSettings,
        canopyWinds,
        color,
    }: {
        jumperStarts: LatLng[];
        jumpers: JumpRunJumper[];
        calculation: JumpRunCalculation;
        jumpRunSettings: JumpRunSettings;
        canopyWinds: WindAtHeight[];
        color: string;
    },
) {
    let missing = false;

    jumperStarts.forEach((start, index) => {
        const jumper = jumpers[index] ?? DEFAULT_JUMPER;
        const path = calculation.drift(jumper);

        const positions =
            path?.map((offset) => driftCoordinates(start, offset)) ?? [];

        const canopyPositions = getCanopyPositions(
            positions.at(-1),
            jumper,
            jumpRunSettings,
            canopyWinds,
        );

        missing ||= !path;

        updatePath(group, freefall, index, positions, {
            color,
            weight: 3,
            className: "freefall-drift-line",
        });

        updatePath(group, canopy, index, canopyPositions, {
            color,
            weight: 1,
            className: "parachute-drift-line",
        });
    });

    for (const lines of [freefall, canopy]) {
        for (const removed of lines.splice(jumperStarts.length)) {
            group.removeLayer(removed);
        }
    }

    return missing;
}

function getCanopyPositions(
    opening: [number, number] | undefined,
    jumper: JumpRunJumper,
    settings: JumpRunSettings,
    canopyWinds: WindAtHeight[],
) {
    if (!opening) {
        return [];
    }

    const path = getCanopyDrift(
        canopyWinds,
        jumper.openingHeight,
        settings.canopyDescentRateMps,
        CANOPY_PATTERN_HEIGHT,
    );

    return (
        path?.map((offset) => driftCoordinates(latLng(opening), offset)) ?? []
    );
}

/** Reuse or create the jumper's line, and show it only when it has a path. */
function updatePath(
    group: LayerGroup,
    lines: Polyline[],
    index: number,
    positions: LatLngExpression[],
    {
        color,
        weight,
        className,
    }: { color: string; weight: number; className: string },
) {
    const line =
        lines[index] ??
        polyline([], {
            color,
            weight,
            lineCap: "round",
            interactive: false,
            className,
        });

    lines[index] = line;
    line.setStyle({ color }).setLatLngs(positions);
    if (positions.length) {
        line.addTo(group);
    } else {
        group.removeLayer(line);
    }
}
