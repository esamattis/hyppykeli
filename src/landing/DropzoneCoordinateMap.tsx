import "./DropzoneCoordinateMap.css";
import type { LatLngTuple } from "leaflet";
import type { JSX } from "preact";
import { useState } from "preact/hooks";
import { t } from "#app/i18n/index.ts";
import type { PlaceSearchResult } from "#app/landing/api.ts";
import { PlaceSearch } from "#app/landing/PlaceSearch.tsx";
import { useDropzoneMap } from "#app/landing/useDropzoneMap.tsx";
import { Button } from "#app/shared/Button.tsx";
import { Icon } from "#app/shared/icons.tsx";

/** Button state for centring on the visitor's own position. */
function useGeolocation(onPosition: (position: LatLngTuple) => void) {
    const [locating, setLocating] = useState(false);

    function getLocation(event: JSX.TargetedMouseEvent<HTMLButtonElement>) {
        event.stopPropagation();
        setLocating(true);

        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setLocating(false);
                onPosition([coords.latitude, coords.longitude]);
            },
            () => setLocating(false),
        );
    }

    return { locating, getLocation };
}

export function DropzoneCoordinateMap({
    onSelect,
}: {
    onSelect: (lat: string, lon: string) => void;
}) {
    const { containerRef, ready, visit } = useDropzoneMap(onSelect);
    const { locating, getLocation } = useGeolocation(visit);

    function selectPlace(result: PlaceSearchResult) {
        visit([Number(result.lat), Number(result.lon)]);
    }

    return (
        <>
            <div
                class="DropzoneCoordinateMap mb-4"
                role="region"
                aria-label={t("landing.mapRegion")}
            >
                <div class="map-canvas" ref={containerRef} />
                <Button
                    class="location-button p-0"
                    id="get-location"
                    type="button"
                    aria-label={t("landing.useLocation")}
                    data-tooltip={t("landing.useLocation")}
                    disabled={locating || !ready}
                    onClick={getLocation}
                >
                    <Icon name="location" size={24} />
                </Button>
            </div>
            <PlaceSearch onSelect={selectPlace} disabled={!ready} />
        </>
    );
}
