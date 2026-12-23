import { enableRightClickZoomOut } from "#app/map/rightClickZoom.ts";
import { isFiniteNumber, useMapState } from "#app/map/mapState.ts";
import { holdAnimations } from "#app/state/animations.ts";
import { getTheme } from "#app/styles/tokens.ts";
import { circleMarker, map, tileLayer } from "leaflet";
import {
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "preact/hooks";
import type { LatLngLiteral, Map as LeafletMap, Point } from "leaflet";
import type { RefObject } from "preact";

interface LeafletMapOptions {
    containerRef: RefObject<HTMLDivElement>;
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
    const savedMapViewRef = useRef("");
    const [mapVisible, setMapVisible] = useState(false);
    const [draggingMap, setDraggingMap] = useState(false);
    const [touchZoomingMap, setTouchZoomingMap] = useState(false);
    const [leafletInstance, setLeafletInstance] = useState<LeafletMap | null>(
        null,
    );
    const [zoom, setZoom] = useMapState(
        "map_zoom",
        14,
        (value) => isFiniteNumber(value) && value >= 0 && value <= 19,
    );
    const [centerLat, setCenterLat] = useMapState(
        "map_center_lat",
        null as number | null,
        (value) =>
            value === null || (isFiniteNumber(value) && Math.abs(value) <= 90),
    );
    const [centerLon, setCenterLon] = useMapState(
        "map_center_lon",
        null as number | null,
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
    const setCenter = (value: LatLngLiteral) => {
        setCenterLat(value.lat);
        setCenterLon(value.lng);
    };

    useEffect(() => {
        const container = containerRef.current;
        if (!container) return;
        const observer = new IntersectionObserver(([entry]) => {
            setMapVisible(entry?.isIntersecting ?? false);
        });
        observer.observe(container);
        return () => observer.disconnect();
    }, [coordinates]);

    useEffect(() => {
        if (!containerRef.current || !coordinates) return;
        const [lat, lon] = coordinates.split(",").map(Number);
        if (
            lat === undefined ||
            lon === undefined ||
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            Math.abs(lat) > 90 ||
            Math.abs(lon) > 180
        )
            return;
        const container = containerRef.current;
        const leafletMap = map(container, {
            zoomControl: false,
            scrollWheelZoom: false,
            touchZoom: true,
            bounceAtZoomLimits: false,
            zoomSnap: 0,
            tapHold: false,
        }).setView(center ?? [lat, lon], zoom);
        const disableRightClickZoomOut = enableRightClickZoomOut(leafletMap);
        leafletRef.current = leafletMap;
        setLeafletInstance(leafletMap);
        onCreate();
        setDraggingMap(false);
        setTouchZoomingMap(false);
        let restoreControls: ReturnType<typeof setTimeout> | undefined;
        let mapDragActive = false;
        let mapDragMoved = false;
        let dragOrigin: Point | null = null;
        const startMapDrag = () => {
            clearTimeout(restoreControls);
            mapDragActive = true;
            mapDragMoved = false;
            dragOrigin = leafletMap.project(leafletMap.getCenter());
        };
        const followMapDrag = () => {
            if (!dragOrigin || mapDragMoved) return;
            // Measure map movement in screen pixels so the threshold stays
            // consistent at every zoom level and on mouse and touch devices.
            if (
                leafletMap
                    .project(leafletMap.getCenter())
                    .distanceTo(dragOrigin) >= 20
            ) {
                mapDragMoved = true;
                setDraggingMap(true);
            }
        };
        const finishMapPan = () => {
            if (!mapDragActive) return;
            mapDragActive = false;
            dragOrigin = null;
            restoreControls = setTimeout(() => setDraggingMap(false), 300);
        };
        leafletMap.on("dragstart", startMapDrag);
        leafletMap.on("drag", followMapDrag);
        // moveend includes inertial panning after the pointer is released.
        leafletMap.on("moveend", finishMapPan);

        // Leaflet drops wheel zoom requests during its zoom animation. Tiny
        // fractional steps therefore feel slow; use its default wheel steps,
        // while keeping fractional zoom for smooth two-finger pan and pinch.
        let touchZoomActive = false;
        const useWheelZoomSteps = () => {
            leafletMap.options.zoomSnap = 1;
        };
        const useTouchZoomSteps = (event: TouchEvent) => {
            touchZoomActive = event.touches.length === 2;
            leafletMap.options.zoomSnap = 0;
        };
        const finishTouchZoom = (event: TouchEvent) => {
            touchZoomActive = event.touches.length === 2;
        };
        container.addEventListener("wheel", useWheelZoomSteps, {
            capture: true,
            passive: true,
        });
        container.addEventListener("touchstart", useTouchZoomSteps, {
            capture: true,
            passive: true,
        });

        container.addEventListener("touchend", finishTouchZoom, true);
        container.addEventListener("touchcancel", finishTouchZoom, true);

        const theme = getTheme(containerRef.current ?? undefined);
        circleMarker([lat, lon], {
            className: "map-location-marker",
            radius: 8,
            color: theme.mapDirection,
            fillColor: theme.mapOutline,
            fillOpacity: 1,
            weight: 3,
        }).addTo(leafletMap);
        const saveView = () => {
            const current = leafletMap.getCenter();
            savedMapViewRef.current = JSON.stringify([
                current.lat,
                current.lng,
                leafletMap.getZoom(),
            ]);
            setCenter({ lat: current.lat, lng: current.lng });
            setZoom(leafletMap.getZoom());
        };
        leafletMap.on("moveend", saveView);
        let releaseZoom: (() => void) | undefined;
        const pauseMapAnimations = () => {
            // Keep pinch controls hidden through Leaflet's settling animation.
            setTouchZoomingMap(touchZoomActive);
            releaseZoom ??= holdAnimations();
        };
        const releaseMapAnimations = () => {
            setTouchZoomingMap(false);
            releaseZoom?.();
            releaseZoom = undefined;
        };
        leafletMap.on("zoomstart", pauseMapAnimations);
        leafletMap.on("zoomend", releaseMapAnimations);
        saveView();
        const observer = new ResizeObserver(([entry]) => {
            const frame = container.closest(".map-frame");
            if (entry && frame instanceof HTMLElement) {
                frame.style.setProperty(
                    "--map-viewport-height",
                    `${entry.contentRect.height}px`,
                );
            }
            leafletMap.invalidateSize({ pan: false });
        });
        observer.observe(containerRef.current);
        return () => {
            clearTimeout(restoreControls);
            leafletMap.off("dragstart", startMapDrag);
            leafletMap.off("drag", followMapDrag);
            leafletMap.off("moveend", finishMapPan);
            leafletMap.off("zoomstart", pauseMapAnimations);
            leafletMap.off("zoomend", releaseMapAnimations);
            releaseMapAnimations();
            if (leafletRef.current === leafletMap) leafletRef.current = null;
            observer.disconnect();
            container.removeEventListener("wheel", useWheelZoomSteps, true);
            disableRightClickZoomOut();
            container.removeEventListener(
                "touchstart",
                useTouchZoomSteps,
                true,
            );
            container.removeEventListener("touchend", finishTouchZoom, true);
            container.removeEventListener("touchcancel", finishTouchZoom, true);
            leafletMap.remove();
        };
    }, [coordinates]);

    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) return;
        const layer = tileLayer(
            satellite
                ? "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                : "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
            {
                maxZoom: 19,
                attribution: satellite
                    ? "Tiles © Esri"
                    : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
            },
        ).addTo(leafletInstance);
        return () => {
            layer.remove();
        };
    }, [leafletInstance, satellite]);

    useLayoutEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) return;
        const container = leafletInstance.getContainer();
        // Leaflet owns the container's other classes. Toggle only our mode
        // class so Preact does not overwrite them when direction mode changes.
        container.classList.toggle("direction-setting", placingDirection);
        if (placingDirection) leafletInstance.dragging.disable();
        else leafletInstance.dragging.enable();
        // Choose dragging before Leaflet captures the pointer. In the embedded
        // map, one finger scrolls the page; in full window, it pans the map.
        const selectDragging = (event: PointerEvent) => {
            if (
                placingDirection ||
                (event.pointerType === "touch" && !fullWindow)
            )
                leafletInstance.dragging.disable();
            else leafletInstance.dragging.enable();
        };
        container.addEventListener("pointerdown", selectDragging, true);
        return () => {
            container.removeEventListener("pointerdown", selectDragging, true);
        };
    }, [leafletInstance, fullWindow, placingDirection]);

    useLayoutEffect(() => {
        if (
            !leafletInstance ||
            leafletRef.current !== leafletInstance ||
            !placingDirection
        )
            return;
        const handlers = [
            leafletInstance.doubleClickZoom,
            leafletInstance.touchZoom,
            leafletInstance.boxZoom,
            leafletInstance.keyboard,
        ];
        const enabledHandlers = handlers.filter((handler) => handler.enabled());
        handlers.forEach((handler) => handler.disable());
        return () => {
            // Coordinate changes and unmounts can remove the map before this
            // cleanup runs. Only restore controls on the map still in use.
            if (leafletRef.current !== leafletInstance) return;
            enabledHandlers.forEach((handler) => handler.enable());
        };
    }, [leafletInstance, placingDirection]);

    useLayoutEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) return;
        if (fullWindow && !placingDirection)
            leafletInstance.scrollWheelZoom.enable();
        else leafletInstance.scrollWheelZoom.disable();
    }, [leafletInstance, fullWindow, placingDirection]);

    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) return;
        // Our moveend snapshots can render after a flight has already begun.
        // Reapplying them would stop that flight at its previous viewport.
        if (
            JSON.stringify([centerLat, centerLon, zoom]) ===
            savedMapViewRef.current
        )
            return;
        const [lat, lng] = coordinates?.split(",").map(Number) ?? [];
        const target =
            center ??
            (lat !== undefined && lng !== undefined
                ? { lat, lng }
                : leafletInstance.getCenter());
        if (
            !leafletInstance.getCenter().equals(target, 1e-8) ||
            leafletInstance.getZoom() !== zoom
        )
            leafletInstance.setView(target, zoom, { animate: false });
    }, [leafletInstance, center, zoom, coordinates]);

    return {
        leafletInstance,
        leafletRef,
        mapVisible,
        draggingMap,
        touchZoomingMap,
        zoom,
    };
}
