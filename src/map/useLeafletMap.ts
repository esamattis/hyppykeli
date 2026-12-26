import {
    addLocationMarker,
    createLeafletMap,
    observeMapSize,
    parseMapLocation,
    pauseAnimationsDuringZoom,
    switchZoomSteps,
    trackMapDrag,
} from "#app/map/leafletMapSetup.ts";
import { enableRightClickZoomOut } from "#app/map/rightClickZoom.ts";
import { useMapInteractionModes } from "#app/map/useMapInteractionModes.ts";
import {
    useRestoreMapView,
    useSavedMapView,
} from "#app/map/useSavedMapView.ts";
import { useTileLayer } from "#app/map/useTileLayer.ts";
import { useEffect, useRef, useState } from "preact/hooks";
import type { Map as LeafletMap } from "leaflet";
import type { RefObject } from "preact";

interface LeafletMapOptions {
    containerRef: RefObject<HTMLDivElement | null>;
    /** "lat,lon" of the forecast; the map is recreated when they change. */
    coordinates: string | null | undefined;
    fullWindow: boolean;
    placingDirection: boolean;
    satellite: boolean;
    onCreate: () => void;
}

/**
 * Own the Leaflet map: its lifecycle, tiles, saved view and interaction modes.
 * Effects using `leafletInstance` must check that it is still in `leafletRef`,
 * because the state lags behind when the map is removed or recreated.
 */
export function useLeafletMap({
    containerRef,
    coordinates,
    fullWindow,
    placingDirection,
    satellite,
    onCreate,
}: LeafletMapOptions) {
    const leafletRef = useRef<LeafletMap>(null);
    const [draggingMap, setDraggingMap] = useState(false);
    const [touchZoomingMap, setTouchZoomingMap] = useState(false);

    const [leafletInstance, setLeafletInstance] = useState<LeafletMap | null>(
        null,
    );

    const savedView = useSavedMapView();
    const mapVisible = useMapVisibility(containerRef, coordinates);

    useEffect(() => {
        const container = containerRef.current;
        if (!container || !coordinates) {
            return;
        }

        const location = parseMapLocation(coordinates);
        if (!location) {
            return;
        }

        const leafletMap = createLeafletMap(
            container,
            savedView.center ?? location,
            savedView.zoom,
        );

        const disableRightClickZoomOut = enableRightClickZoomOut(leafletMap);
        leafletRef.current = leafletMap;
        setLeafletInstance(leafletMap);
        onCreate();
        setDraggingMap(false);
        setTouchZoomingMap(false);

        const stopDragTracking = trackMapDrag(leafletMap, setDraggingMap);
        const zoomSteps = switchZoomSteps(leafletMap, container);
        addLocationMarker(leafletMap, location, container);

        const saveView = () => savedView.saveView(leafletMap);
        leafletMap.on("moveend", saveView);

        const stopZoomPausing = pauseAnimationsDuringZoom(
            leafletMap,
            zoomSteps.isTouchZooming,
            setTouchZoomingMap,
        );

        saveView();
        const stopSizeObserving = observeMapSize(leafletMap, container);

        return () => {
            stopDragTracking();
            stopZoomPausing();
            if (leafletRef.current === leafletMap) {
                leafletRef.current = null;
            }

            stopSizeObserving();
            zoomSteps.detach();
            disableRightClickZoomOut();
            leafletMap.remove();
        };
    }, [coordinates]);

    useTileLayer(leafletInstance, leafletRef, satellite);

    useMapInteractionModes(
        leafletInstance,
        leafletRef,
        fullWindow,
        placingDirection,
    );

    useRestoreMapView(leafletInstance, leafletRef, coordinates, savedView);

    return {
        leafletInstance,
        leafletRef,
        mapVisible,
        draggingMap,
        touchZoomingMap,
        zoom: savedView.zoom,
    };
}

/** Whether any part of the map is on screen. */
function useMapVisibility(
    containerRef: RefObject<HTMLDivElement | null>,
    coordinates: string | null | undefined,
) {
    const [mapVisible, setMapVisible] = useState(false);

    useEffect(() => {
        const container = containerRef.current;
        if (!container) {
            return;
        }

        const observer = new IntersectionObserver(([entry]) => {
            setMapVisible(entry?.isIntersecting ?? false);
        });

        observer.observe(container);
        return () => observer.disconnect();
    }, [coordinates]);

    return mapVisible;
}
