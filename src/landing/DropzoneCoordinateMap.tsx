import "./DropzoneCoordinateMap.css";
import type { LatLngTuple } from "leaflet";
import { render, type JSX } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import { t } from "#app/i18n/index.ts";
import type { PlaceSearchResult } from "#app/landing/api.ts";
import type { DropzoneMap } from "#app/landing/dropzoneMap.ts";
import { PlaceSearch } from "#app/landing/PlaceSearch.tsx";
import { Button } from "#app/shared/Button.tsx";
import { Icon } from "#app/shared/icons.tsx";

export function DropzoneCoordinateMap({
    onSelect,
}: {
    onSelect: (lat: string, lon: string) => void;
}) {
    const containerRef = useRef<HTMLDivElement>(null);
    const onSelectRef = useRef(onSelect);
    onSelectRef.current = onSelect;
    const [dropzoneMap, setDropzoneMap] = useState<DropzoneMap | null>(null);
    const [locating, setLocating] = useState(false);

    useEffect(() => {
        let active = true;
        let created: DropzoneMap | undefined;
        async function load(container: HTMLElement) {
            const { createDropzoneMap } =
                await import("#app/landing/dropzoneMap.ts");
            if (!active) return;
            const instance = createDropzoneMap(container, (position) =>
                showCreatePopup(instance, position),
            );
            created = instance;
            setDropzoneMap(instance);
        }
        if (containerRef.current) {
            load(containerRef.current).catch((error) =>
                console.error("Could not load the map", error),
            );
        }
        return () => {
            active = false;
            if (!created) return;
            render(null, created.popupContent);
            created.destroy();
        };
    }, []);

    function showCreatePopup(
        target: DropzoneMap,
        position: LatLngTuple,
        autoPan = true,
    ) {
        const [latitude, longitude] = position;
        render(
            <Button
                onClick={() => {
                    onSelectRef.current(
                        latitude.toFixed(5),
                        longitude.toFixed(5),
                    );
                    target.closePopup();
                }}
            >
                {t("landing.mapCreate")}
            </Button>,
            target.popupContent,
        );
        target.openPopup(position, autoPan);
    }

    function visit(position: LatLngTuple) {
        if (!dropzoneMap) return;
        dropzoneMap.flyTo(position);
        showCreatePopup(dropzoneMap, position, false);
    }

    function selectPlace(result: PlaceSearchResult) {
        visit([Number(result.lat), Number(result.lon)]);
    }

    function getLocation(event: JSX.TargetedMouseEvent<HTMLButtonElement>) {
        event.stopPropagation();
        setLocating(true);
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => {
                setLocating(false);
                visit([coords.latitude, coords.longitude]);
            },
            () => setLocating(false),
        );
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
                    disabled={locating || !dropzoneMap}
                    onClick={getLocation}
                >
                    <Icon name="location" size={24} />
                </Button>
            </div>
            <PlaceSearch onSelect={selectPlace} disabled={!dropzoneMap} />
        </>
    );
}
