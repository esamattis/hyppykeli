import "./MapNavigationControls.css";
import { WakeLockToggle } from "#app/app/WakeLockToggle.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { t } from "#app/i18n/index.ts";
import type { Map as LeafletMap } from "leaflet";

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
        <div class="MapNavigationControls map-navigation-controls">
            <div class="map-zoom-controls">
                <ToolbarButton
                    icon="plus"
                    label={t("toolbar.zoomIn")}
                    disabled={disabled || !map || zoom >= map.getMaxZoom()}
                    onClick={() => map?.zoomIn()}
                />
                <ToolbarButton
                    icon="minus"
                    label={t("toolbar.zoomOut")}
                    disabled={disabled || !map || zoom <= map.getMinZoom()}
                    onClick={() => map?.zoomOut()}
                />
            </div>
            <ToolbarButton
                icon="globe"
                label={t("toolbar.satellite")}
                pressed={satellite}
                disabled={disabled || !map}
                onClick={onToggleSatellite}
            />
            <ToolbarButton
                icon="fitView"
                label={t("toolbar.positionView")}
                disabled={disabled || !canFit}
                onClick={onFit}
            />
            {canFocusStation && (
                <ToolbarButton
                    icon="weatherStation"
                    label={t("toolbar.station")}
                    disabled={disabled || !map || !canFocusStation}
                    onClick={onFocusStation}
                />
            )}
            {fullWindow && <WakeLockToggle compact={true} />}
        </div>
    );
}
