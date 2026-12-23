import "#app/map/leaflet.css";
import {
    divIcon,
    map,
    marker,
    popup,
    tileLayer,
    type LatLngTuple,
} from "leaflet";
import {
    completeDropzones,
    dropzoneCoordinates,
    dropzoneHref,
    partialDropzones,
} from "#app/dropzones.ts";
import { enableRightClickZoomOut } from "#app/map/rightClickZoom.ts";

const PIN = `<svg viewBox="0 0 32 40" width="32" height="40" aria-hidden="true"><path d="M16 1C8 1 1 7 1 15c0 11 15 24 15 24s15-13 15-24C31 7 24 1 16 1Z" fill="var(--color-map-direction)" stroke="var(--color-map-outline)" stroke-width="2"/><circle cx="16" cy="15" r="5" fill="var(--color-map-outline)"/></svg>`;

export type DropzoneMap = ReturnType<typeof createDropzoneMap>;

/**
 * Leaflet side of the landing page map. Loaded on demand: Leaflet needs a
 * browser, and the landing page is also rendered in Node.
 * @param onPick called when the visitor clicks a spot on the map
 */
export function createDropzoneMap(
    container: HTMLElement,
    onPick: (position: LatLngTuple) => void,
) {
    const leafletMap = map(container, { scrollWheelZoom: true }).setView(
        [64.5, 26],
        5,
    );

    const disableRightClickZoomOut = enableRightClickZoomOut(leafletMap);
    const popupContent = document.createElement("div");
    const createPopup = popup({ closeButton: false });

    tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> | <a href="https://nominatim.org/">Nominatim</a> | <a href="https://open-meteo.com/">Open-Meteo</a>',
        maxZoom: 19,
    }).addTo(leafletMap);

    const pins: LatLngTuple[] = [];
    for (const dz of [...completeDropzones, ...partialDropzones]) {
        const coordinates = dropzoneCoordinates(dz);
        if (!coordinates) {
            continue;
        }

        pins.push(coordinates);
        const link = document.createElement("a");
        link.href = dropzoneHref(dz);
        link.setAttribute("aria-label", dz.name);
        link.setAttribute("data-tooltip", dz.name);
        link.className = "dropzone-pin";
        link.innerHTML = PIN;

        marker(coordinates, {
            icon: divIcon({
                html: link,
                className: "dropzone-marker",
                iconSize: [32, 40],
                iconAnchor: [16, 40],
            }),
            keyboard: false,
            bubblingMouseEvents: false,
        }).addTo(leafletMap);
    }

    leafletMap.fitBounds(pins, { padding: [24, 44], animate: false });
    leafletMap.on("click", ({ latlng }) => onPick([latlng.lat, latlng.lng]));

    const observer = new ResizeObserver(() => leafletMap.invalidateSize());
    observer.observe(container);

    return {
        /** Element shown inside the popup; the caller renders into it. */
        popupContent,
        openPopup(position: LatLngTuple, autoPan: boolean) {
            createPopup.options.autoPan = autoPan;

            createPopup
                .setLatLng(position)
                .setContent(popupContent)
                .openOn(leafletMap);
        },
        closePopup() {
            leafletMap.closePopup();
        },
        flyTo(position: LatLngTuple) {
            leafletMap.flyTo(position, 13);
        },
        destroy() {
            observer.disconnect();
            disableRightClickZoomOut();
            leafletMap.remove();
        },
    };
}
