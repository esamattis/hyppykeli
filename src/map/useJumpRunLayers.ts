import {
    clearRunLayers,
    createDriftLayers,
    createRunLayers,
    followRunLine,
    updateDriftPaths,
    updateExitMarkers,
    updateLandingMarker,
} from "#app/map/jumpRunLayers.ts";
import { getTheme } from "#app/styles/tokens.ts";
import { useEffect, useMemo, useState } from "preact/hooks";
import type { JumpRun } from "#app/map/useJumpRun.ts";
import type { Map as LeafletMap } from "leaflet";
import type { RefObject } from "preact";

/**
 * Draw the run line, jumpers, drift paths and landing point.
 * Returns whether any freefall path could not be calculated.
 */
export function useJumpRunLayers(
    leafletInstance: LeafletMap | null,
    leafletRef: RefObject<LeafletMap | null>,
    containerRef: RefObject<HTMLDivElement | null>,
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
    const readTheme = () => getTheme(containerRef.current ?? undefined);

    // Keep Leaflet layers mounted across weather updates and minute ticks.
    const runLayers = useMemo(
        () => createRunLayers(readTheme().mapDirection),
        [leafletInstance],
    );

    const driftLayers = useMemo(createDriftLayers, [leafletInstance]);

    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) {
            return;
        }

        runLayers.group.addTo(leafletInstance);
        driftLayers.group.addTo(leafletInstance);
        return () => {
            runLayers.group.remove();
            driftLayers.group.remove();
        };
    }, [leafletInstance, runLayers, driftLayers]);

    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) {
            return;
        }

        updateLandingMarker(driftLayers, runLandingTarget);
    }, [
        leafletInstance,
        driftLayers,
        runLandingTarget?.lat,
        runLandingTarget?.lng,
    ]);

    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) {
            return;
        }

        if (!jumpRunStart) {
            clearRunLayers(runLayers);
            return;
        }

        const { group, line } = runLayers;
        line.addTo(group);

        const stopFollowing = followRunLine(
            leafletInstance,
            line,
            jumpRunStart,
            jumpRunSettings.direction,
        );

        const theme = readTheme();
        line.setStyle({ color: theme.mapDirection });
        updateExitMarkers(runLayers, jumperStarts, jumperCount, theme);

        return stopFollowing;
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
        if (!leafletInstance || leafletRef.current !== leafletInstance) {
            return;
        }

        const missing = updateDriftPaths(driftLayers, {
            jumperStarts,
            jumpers,
            calculation,
            jumpRunSettings,
            canopyWinds,
            color: readTheme().mapDrift,
        });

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
