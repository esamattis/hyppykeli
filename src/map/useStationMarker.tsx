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
import type { Map as LeafletMap, Marker } from "leaflet";
import type { RefObject } from "preact";

/** Show the weather station, and fly to it when another view asks for it. */
export function useStationMarker(
    leafletInstance: LeafletMap | null,
    leafletRef: RefObject<LeafletMap>,
    satellite: boolean,
) {
    const stationMarkerRef = useRef<Marker>(null);
    const stationCoordinates = STATION_COORDINATES.value;
    const focusRequest = MAP_FOCUS_REQUEST.value;
    const stationName = STATION_NAME.value;
    const stationSourceLabel = t(
        stationName?.endsWith("(Digitraffic)")
            ? "map.fintrafficStation"
            : "map.fmiStation",
    );
    const stationLabel = `${stationSourceLabel} - ${stationName?.replace(/\s*\((?:FMI|Digitraffic)\)$/, "") ?? ""}`;
    const landingCoordinates = LANDING_COORDINATES.value;
    const stationDistance =
        stationCoordinates && landingCoordinates
            ? (
                  coordinateDistance(stationCoordinates, [
                      landingCoordinates.lat,
                      landingCoordinates.lng,
                  ]) / 1000
              ).toFixed(1)
            : null;

    useEffect(() => {
        if (
            !leafletInstance ||
            leafletRef.current !== leafletInstance ||
            !stationCoordinates ||
            !stationName
        )
            return;
        const [lat, lng] = stationCoordinates.split(",").map(Number);
        if (
            lat === undefined ||
            lng === undefined ||
            !isValidPosition({ lat, lng })
        )
            return;
        const label = document.createElement("div");
        const stationTitle = document.createElement("div");
        stationTitle.textContent = stationLabel;
        label.append(stationTitle);
        if (stationDistance !== null) {
            const distance = document.createElement("div");
            distance.textContent = t("map.stationDistance", stationDistance);
            label.append(distance);
        }
        const iconContent = document.createElement("span");
        render(<Icon name="weatherStation" size={18} />, iconContent);
        const station = marker([lat, lng], {
            icon: divIcon({
                html: iconContent,
                className: "weather-station-marker",
                iconSize: [28, 28],
                iconAnchor: [14, 14],
                popupAnchor: [0, -14],
            }),
        })
            .bindPopup(label, {
                className: "weather-station-callout",
            })
            .addTo(leafletInstance);
        station.getElement()?.setAttribute("aria-label", stationLabel);
        stationMarkerRef.current = station;
        return () => {
            if (stationMarkerRef.current === station)
                stationMarkerRef.current = null;
            station.remove();
            render(null, iconContent);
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
        )
            return;
        leafletInstance.closePopup();
        leafletInstance.once("moveend", () => {
            if (
                leafletRef.current === leafletInstance &&
                leafletInstance.getCenter().equals(focusRequest, 1e-8)
            )
                stationMarkerRef.current?.openPopup();
        });
        leafletInstance.flyTo(
            focusRequest,
            Math.max(15, leafletInstance.getZoom()),
            {
                animate: !matchMedia("(prefers-reduced-motion: reduce)")
                    .matches,
                duration: 0.8,
            },
        );
        MAP_FOCUS_REQUEST.value = null;
    }, [leafletInstance, focusRequest]);
}
