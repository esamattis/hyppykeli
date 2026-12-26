import type { LatLngTuple } from "leaflet";
import type { TargetedMouseEvent } from "preact";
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

    function getLocation(event: TargetedMouseEvent<HTMLButtonElement>) {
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
                class="DropzoneCoordinateMap relative mb-4 h-[min(48vh,420px)] min-h-[280px] overflow-hidden rounded-sm border border-border"
                role="region"
                aria-label={t("landing.mapRegion")}
            >
                <div
                    class="map-canvas h-full cursor-crosshair"
                    ref={containerRef}
                />
                <Button
                    class="location-button absolute top-3 right-3 z-1000 grid size-11 place-items-center p-0 shadow-panel"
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
