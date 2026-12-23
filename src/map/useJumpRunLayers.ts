import { CANOPY_PATTERN_HEIGHT, getCanopyDrift } from "#app/map/canopy.ts";
import { driftCoordinates } from "#app/map/freefall.ts";
import { DEFAULT_JUMPER } from "#app/map/useJumpRun.ts";
import { getTheme } from "#app/styles/tokens.ts";
import {
    circleMarker,
    divIcon,
    latLng,
    layerGroup,
    marker,
    point,
    polyline,
} from "leaflet";
import { useEffect, useMemo, useState } from "preact/hooks";
import type { JumpRun } from "#app/map/useJumpRun.ts";
import type { CircleMarker, Map as LeafletMap, Polyline } from "leaflet";
import type { RefObject } from "preact";

/**
 * Draw the run line, jumpers, drift paths and landing point.
 * Returns whether any freefall path could not be calculated.
 */
export function useJumpRunLayers(
    leafletInstance: LeafletMap | null,
    leafletRef: RefObject<LeafletMap>,
    containerRef: RefObject<HTMLDivElement>,
    satellite: boolean,
    {
        jumpRunStart,
        jumpRunSettings,
        jumpers,
        jumperCount,
        jumperStarts,
        calculation,
        runLandingTarget,
        canopyWinds,
        windInputs,
    }: JumpRun,
) {
    const [driftMissing, setDriftMissing] = useState(false);
    // Keep Leaflet layers mounted across weather updates and minute ticks.
    const runLayers = useMemo(
        () => ({
            group: layerGroup(),
            line: polyline([], {
                color: getTheme(containerRef.current ?? undefined).mapDirection,
                weight: 3,
                dashArray: "8 6",
                interactive: false,
                className: "jump-run-line",
            }),
            markers: [] as CircleMarker[],
        }),
        [leafletInstance],
    );
    const driftLayers = useMemo(
        () => ({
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
            freefall: [] as Polyline[],
            canopy: [] as Polyline[],
        }),
        [leafletInstance],
    );
    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) return;
        runLayers.group.addTo(leafletInstance);
        driftLayers.group.addTo(leafletInstance);
        return () => {
            runLayers.group.remove();
            driftLayers.group.remove();
        };
    }, [leafletInstance, runLayers, driftLayers]);
    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) return;
        if (runLandingTarget)
            driftLayers.landing
                .setLatLng(runLandingTarget)
                .addTo(driftLayers.group);
        else driftLayers.group.removeLayer(driftLayers.landing);
    }, [
        leafletInstance,
        driftLayers,
        runLandingTarget?.lat,
        runLandingTarget?.lng,
    ]);
    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) return;
        const { group, line, markers } = runLayers;
        if (!jumpRunStart) {
            group.clearLayers();
            markers.length = 0;
            return;
        }
        line.addTo(group);
        // Extend beyond the viewport in both directions, including after panning
        // away from the exit point. The line does not depend on jumper spacing.
        const updateLine = () => {
            const start = leafletInstance.project(jumpRunStart);
            const radians = (jumpRunSettings.direction * Math.PI) / 180;
            const direction = point(Math.sin(radians), -Math.cos(radians));
            const size = leafletInstance.getSize();
            const center = leafletInstance.project(leafletInstance.getCenter());
            const length =
                start.distanceTo(center) + Math.hypot(size.x, size.y);
            const offset = direction.multiplyBy(length);
            line.setLatLngs([
                leafletInstance.unproject(start.subtract(offset)),
                leafletInstance.unproject(start.add(offset)),
            ]);
        };
        updateLine();
        leafletInstance.on("moveend zoomend resize", updateLine);
        const theme = getTheme(containerRef.current ?? undefined);
        line.setStyle({ color: theme.mapDirection });
        jumperStarts.forEach((start, index) => {
            const isEndpoint = index === 0 || index === jumperCount - 1;
            const color =
                index === 0
                    ? theme.mapFirstJumper
                    : index === jumperCount - 1
                      ? theme.mapLastJumper
                      : theme.mapDirection;
            const options = {
                radius: isEndpoint ? 7 : 5,
                color: isEndpoint ? theme.mapOutline : color,
                fillColor: isEndpoint ? color : theme.mapOutline,
                fillOpacity: 1,
                weight: 3,
                interactive: false,
                className: "jump-run-jumper",
            };
            const marker = markers[index] ?? circleMarker(start, options);
            markers[index] = marker;
            marker.setLatLng(start).setStyle(options).addTo(group);
        });
        for (const marker of markers.splice(jumperStarts.length))
            group.removeLayer(marker);
        return () => {
            leafletInstance.off("moveend zoomend resize", updateLine);
        };
    }, [
        leafletInstance,
        runLayers,
        satellite,
        jumpRunStart,
        jumpRunSettings,
        jumperCount,
        ...windInputs,
    ]);
    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) return;
        const { group, freefall, canopy } = driftLayers;
        let missing = false;
        const theme = getTheme(containerRef.current ?? undefined);
        jumperStarts.forEach((start, index) => {
            const jumper = jumpers[index] ?? DEFAULT_JUMPER;
            const path = calculation.drift(jumper);
            const positions =
                path?.map((offset) => driftCoordinates(start, offset)) ?? [];
            const opening = positions.at(-1);
            const canopyPath =
                opening &&
                getCanopyDrift(
                    canopyWinds,
                    jumper.openingHeight,
                    jumpRunSettings.canopyDescentRateMps,
                    CANOPY_PATTERN_HEIGHT,
                );
            const canopyPositions =
                opening && canopyPath
                    ? canopyPath.map((offset) =>
                          driftCoordinates(latLng(opening), offset),
                      )
                    : [];
            missing ||= !path;
            const freefallLine =
                freefall[index] ??
                polyline([], {
                    color: theme.mapDrift,
                    weight: 3,
                    lineCap: "round",
                    interactive: false,
                    className: "freefall-drift-line",
                });
            const canopyLine =
                canopy[index] ??
                polyline([], {
                    color: theme.mapDrift,
                    weight: 1,
                    lineCap: "round",
                    interactive: false,
                    className: "parachute-drift-line",
                });
            freefall[index] = freefallLine;
            canopy[index] = canopyLine;
            freefallLine
                .setStyle({ color: theme.mapDrift })
                .setLatLngs(positions);
            canopyLine
                .setStyle({ color: theme.mapDrift })
                .setLatLngs(canopyPositions);
            if (positions.length) freefallLine.addTo(group);
            else group.removeLayer(freefallLine);
            if (canopyPositions.length) canopyLine.addTo(group);
            else group.removeLayer(canopyLine);
        });
        for (const lines of [freefall, canopy]) {
            for (const line of lines.splice(jumperStarts.length))
                group.removeLayer(line);
        }
        setDriftMissing(missing);
    }, [
        leafletInstance,
        driftLayers,
        satellite,
        jumpers,
        ...windInputs,
        jumpRunStart,
        jumpRunSettings,
        jumperCount,
    ]);
    return driftMissing;
}
