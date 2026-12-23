import { cn } from "#app/shared/cn.ts";
import { WakeLockToggle } from "#app/app/WakeLockToggle.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { t } from "#app/i18n/index.ts";
import type { Map as LeafletMap } from "leaflet";
import { CONTROL_BOX, MAP_CONTROL } from "#app/map/controlStyles.ts";

const ZOOM_BUTTON =
    "rounded-none first:rounded-t-sm last:rounded-b-sm hover:bg-map-control-hover";

interface MapNavigationControlsProps {
    fullWindow: boolean;
    map: LeafletMap | null;
    zoom: number;
    satellite: boolean;
    onToggleSatellite: () => void;
    disabled: boolean;
    canFit: boolean;
    onFit: () => void;
    canFocusStation: boolean;
    onFocusStation: () => void;
}

export function MapNavigationControls({
    fullWindow,
    map,
    zoom,
    satellite,
    onToggleSatellite,
    disabled,
    canFit,
    onFit,
    canFocusStation,
    onFocusStation,
}: MapNavigationControlsProps) {
    return (
        <div class="MapNavigationControls map-navigation-controls absolute top-3 left-3 z-700 flex flex-col items-start gap-1.5 map-busy:invisible">
            <div class={cn("map-zoom-controls flex flex-col", CONTROL_BOX)}>
                <ToolbarButton
                    class={ZOOM_BUTTON}
                    icon="plus"
                    label={t("toolbar.zoomIn")}
                    disabled={disabled || !map || zoom >= map.getMaxZoom()}
                    onClick={() => map?.zoomIn()}
                />
                <ToolbarButton
                    class={ZOOM_BUTTON}
                    icon="minus"
                    label={t("toolbar.zoomOut")}
                    disabled={disabled || !map || zoom <= map.getMinZoom()}
                    onClick={() => map?.zoomOut()}
                />
            </div>
            <ToolbarButton
                class={MAP_CONTROL}
                icon="globe"
                label={t("toolbar.satellite")}
                pressed={satellite}
                disabled={disabled || !map}
                onClick={onToggleSatellite}
            />
            <ToolbarButton
                class={MAP_CONTROL}
                icon="fitView"
                label={t("toolbar.positionView")}
                disabled={disabled || !canFit}
                onClick={onFit}
            />
            {canFocusStation && (
                <ToolbarButton
                    class={MAP_CONTROL}
                    icon="weatherStation"
                    label={t("toolbar.station")}
                    disabled={disabled || !map || !canFocusStation}
                    onClick={onFocusStation}
                />
            )}
            {fullWindow && (
                <WakeLockToggle class={MAP_CONTROL} compact={true} />
            )}
        </div>
    );
}
