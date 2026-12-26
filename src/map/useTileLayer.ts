import { tileLayer } from "leaflet";
import { useEffect } from "preact/hooks";
import type { Map as LeafletMap } from "leaflet";
import type { RefObject } from "preact";

const STREET_TILES = {
    url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
};

const SATELLITE_TILES = {
    url: "https://services.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles © Esri",
};

/** Show street or satellite tiles on the map. */
export function useTileLayer(
    leafletInstance: LeafletMap | null,
    leafletRef: RefObject<LeafletMap | null>,
    satellite: boolean,
) {
    useEffect(() => {
        if (!leafletInstance || leafletRef.current !== leafletInstance) {
            return;
        }

        const tiles = satellite ? SATELLITE_TILES : STREET_TILES;

        const layer = tileLayer(tiles.url, {
            maxZoom: 19,
            attribution: tiles.attribution,
        }).addTo(leafletInstance);

        return () => {
            layer.remove();
        };
    }, [leafletInstance, satellite]);
}
