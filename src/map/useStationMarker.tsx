import { MAP_FOCUS_REQUEST } from "#app/map/navigation.ts";
import { t } from "#app/i18n/index.ts";
import {
    coordinateDistance,
    isValidPosition,
} from "#app/shared/coordinates.ts";
import { Icon } from "#app/shared/icons.tsx";
import {
    LANDING_COORDINATES,
    STATION_COORDINATES,
    STATION_NAME,
} from "#app/weather/state.ts";
import { divIcon, marker } from "leaflet";
import { render } from "preact";
import { useEffect, useRef } from "preact/hooks";
import type {
    LatLngExpression,
    LatLngLiteral,
    Map as LeafletMap,
    Marker,
} from "leaflet";
import type { RefObject } from "preact";

/** Show the weather station, and fly to it when another view asks for it. */
export function useStationMarker(
    leafletInstance: LeafletMap | null,
    leafletRef: RefObject<LeafletMap | null>,
    satellite: boolean,
) {
    const stationMarkerRef = useRef<Marker>(null);
    const stationCoordinates = STATION_COORDINATES.value;
    const focusRequest = MAP_FOCUS_REQUEST.value;
    const stationName = STATION_NAME.value;

    const stationLabel = formatStationLabel(stationName);
    const landingCoordinates = LANDING_COORDINATES.value;

    const stationDistance =
        stationCoordinates && landingCoordinates
            ? distanceInKilometres(stationCoordinates, landingCoordinates)
            : null;

    useEffect(() => {
        if (
            !leafletInstance ||
            leafletRef.current !== leafletInstance ||
            !stationCoordinates ||
            !stationName
        ) {
            return;
        }

        const [lat, lng] = stationCoordinates.split(",").map(Number);
        if (
            lat === undefined ||
            lng === undefined ||
            !isValidPosition({ lat, lng })
        ) {
            return;
        }

        const station = addStationMarker(
            leafletInstance,
            { lat, lng },
            stationLabel,
            createStationCallout(stationLabel, stationDistance),
        );

        stationMarkerRef.current = station.marker;
        return () => {
            if (stationMarkerRef.current === station.marker) {
                stationMarkerRef.current = null;
            }

            station.remove();
        };
    }, [
        leafletInstance,
        stationCoordinates,
        stationName,
        stationLabel,
        stationDistance,
        satellite,
    ]);

    useEffect(() => {
        if (
            !focusRequest ||
            !leafletInstance ||
            leafletRef.current !== leafletInstance
        ) {
            return;
        }

        flyToStation(leafletInstance, focusRequest, {
            isCurrent: () => leafletRef.current === leafletInstance,
            onArrive: () => stationMarkerRef.current?.openPopup(),
        });

        MAP_FOCUS_REQUEST.value = null;
    }, [leafletInstance, focusRequest]);
}

function formatStationLabel(stationName: string | null | undefined) {
    const sourceLabel = t(
        stationName?.endsWith("(Digitraffic)")
            ? "map.fintrafficStation"
            : "map.fmiStation",
    );

    const shortName =
        stationName?.replace(/\s*\((?:FMI|Digitraffic)\)$/, "") ?? "";

    return `${sourceLabel} - ${shortName}`;
}

/** Distance from the station to the landing area, with one decimal. */
function distanceInKilometres(
    stationCoordinates: string,
    landing: LatLngLiteral,
) {
    const metres = coordinateDistance(stationCoordinates, [
        landing.lat,
        landing.lng,
    ]);

    return (metres / 1000).toFixed(1);
}

function createStationCallout(title: string, distanceKm: string | null) {
    const content = document.createElement("div");
    const heading = document.createElement("div");
    heading.textContent = title;
    content.append(heading);
    if (distanceKm !== null) {
        const distance = document.createElement("div");
        distance.textContent = t("map.stationDistance", distanceKm);
        content.append(distance);
    }

    return content;
}

function addStationMarker(
    leafletMap: LeafletMap,
    position: LatLngLiteral,
    label: string,
    callout: HTMLElement,
) {
    const iconContent = document.createElement("span");
    render(<Icon name="weatherStation" size={18} />, iconContent);

    const station = marker(position, {
        icon: divIcon({
            html: iconContent,
            className: "weather-station-marker",
            iconSize: [28, 28],
            iconAnchor: [14, 14],
            popupAnchor: [0, -14],
        }),
    })
        .bindPopup(callout, {
            className: "weather-station-callout",
        })
        .addTo(leafletMap);

    station.getElement()?.setAttribute("aria-label", label);

    return {
        marker: station,
        remove() {
            station.remove();
            render(null, iconContent);
        },
    };
}

/** Fly to the requested position, then report if the map arrived there. */
function flyToStation(
    leafletMap: LeafletMap,
    target: LatLngExpression,
    { isCurrent, onArrive }: { isCurrent: () => boolean; onArrive: () => void },
) {
    leafletMap.closePopup();

    leafletMap.once("moveend", () => {
        // Check first: removing the map can also end a movement.
        if (!isCurrent()) {
            return;
        }

        // A map with an odd width or height is centered half a pixel off.
        const offset = leafletMap
            .project(leafletMap.getCenter())
            .distanceTo(leafletMap.project(target));

        if (offset <= 1) {
            onArrive();
        }
    });

    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

    leafletMap.flyTo(target, Math.max(15, leafletMap.getZoom()), {
        animate: !reducedMotion.matches,
        duration: 0.8,
    });
}
