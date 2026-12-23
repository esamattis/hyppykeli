import { Button } from "#app/shared/Button.tsx";
import { t } from "#app/i18n/index.ts";
import { render } from "preact";
import { useEffect, useRef, useState } from "preact/hooks";
import type { LatLngTuple } from "leaflet";
import type { DropzoneMap } from "#app/landing/dropzoneMap.ts";

/**
 * Load the landing page map into the returned container. A picked spot gets a
 * popup whose button reports its coordinates to onSelect.
 */
export function useDropzoneMap(onSelect: (lat: string, lon: string) => void) {
    const containerRef = useRef<HTMLDivElement>(null);
    const onSelectRef = useRef(onSelect);
    const [dropzoneMap, setDropzoneMap] = useState<DropzoneMap | null>(null);
    onSelectRef.current = onSelect;

    function showCreatePopup(
        target: DropzoneMap,
        position: LatLngTuple,
        autoPan = true,
    ) {
        const [latitude, longitude] = position;

        const select = () => {
            onSelectRef.current(latitude.toFixed(5), longitude.toFixed(5));
            target.closePopup();
        };

        render(
            <Button onClick={select}>{t("landing.mapCreate")}</Button>,
            target.popupContent,
        );

        target.openPopup(position, autoPan);
    }

    useEffect(() => {
        let active = true;
        let created: DropzoneMap | undefined;

        async function load(container: HTMLElement) {
            const { createDropzoneMap } =
                await import("#app/landing/dropzoneMap.ts");
            if (!active) {
                return;
            }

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
            if (!created) {
                return;
            }

            render(null, created.popupContent);
            created.destroy();
        };
    }, []);

    /** Fly to a position and offer to create a dropzone there. */
    function visit(position: LatLngTuple) {
        if (!dropzoneMap) {
            return;
        }

        dropzoneMap.flyTo(position);
        showCreatePopup(dropzoneMap, position, false);
    }

    return { containerRef, ready: Boolean(dropzoneMap), visit };
}
