import { isFiniteNumber, useMapState } from "#app/map/mapState.ts";
import { useEffect, useMemo, useRef } from "preact/hooks";
import type { Map as LeafletMap } from "leaflet";
import type { RefObject } from "preact";

/** The map view saved in the URL, so it survives reloads and sharing. */
export function useSavedMapView() {
    const savedMapViewRef = useRef("");

    const [zoom, setZoom] = useMapState(
        "map_zoom",
        14,
        (value) => isFiniteNumber(value) && value >= 0 && value <= 19,
    );

    const [centerLat, setCenterLat] = useMapState(
        "map_center_lat",
        null,
        (value) =>
            value === null || (isFiniteNumber(value) && Math.abs(value) <= 90),
    );

    const [centerLon, setCenterLon] = useMapState(
        "map_center_lon",
        null,
        (value) =>
            value === null || (isFiniteNumber(value) && Math.abs(value) <= 180),
    );

    const center = useMemo(
        () =>
            centerLat !== null && centerLon !== null
                ? { lat: centerLat, lng: centerLon }
                : null,
        [centerLat, centerLon],
    );

    const saveView = (leafletMap: LeafletMap) => {
        const current = leafletMap.getCenter();

        savedMapViewRef.current = JSON.stringify([
            current.lat,
            current.lng,
            leafletMap.getZoom(),
        ]);

        setCenterLat(current.lat);
        setCenterLon(current.lng);
        setZoom(leafletMap.getZoom());
    };

    /** Whether the state is just what `saveView` last read from the map. */
    const isLastSavedView = () =>
        JSON.stringify([centerLat, centerLon, zoom]) ===
        savedMapViewRef.current;

    return { zoom, center, saveView, isLastSavedView };
}

/** Move the map when the saved view changes from outside, such as Back. */
export function useRestoreMapView(
    leafletInstance: LeafletMap | null,
    leafletRef: RefObject<LeafletMap | null>,
    coordinates: string | null | undefined,
    { zoom, center, isLastSavedView }: ReturnType<typeof useSavedMapView>,
) {
    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) {
            return;
        }

        // Our moveend snapshots can render after a flight has already begun.
        // Reapplying them would stop that flight at its previous viewport.
        if (isLastSavedView()) {
            return;
        }

        const [lat, lng] = coordinates?.split(",").map(Number) ?? [];

        const target =
            center ??
            (lat !== undefined && lng !== undefined
                ? { lat, lng }
                : leafletInstance.getCenter());
        if (
            !leafletInstance.getCenter().equals(target, 1e-8) ||
            leafletInstance.getZoom() !== zoom
        ) {
            leafletInstance.setView(target, zoom, { animate: false });
        }
    }, [leafletInstance, center, zoom, coordinates]);
}
