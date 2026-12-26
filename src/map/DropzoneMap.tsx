import "./leaflet.css";
import "./DropzoneMapLayers.css";
import { DirectionOverlay } from "#app/map/DirectionOverlay.tsx";
import {
    getAimableDirection,
    getDisplayedWinds,
} from "#app/map/displayedWinds.ts";
import { MapCloudSummary } from "#app/map/MapCloudSummary.tsx";
import { MapCompass } from "#app/map/MapCompass.tsx";
import { MapErrors } from "#app/map/MapErrors.tsx";
import { MapHeading } from "#app/map/MapHeading.tsx";
import { MapNavigationControls } from "#app/map/MapNavigationControls.tsx";
import { MapToolbar } from "#app/map/MapToolbar.tsx";
import { MapWindOverlay } from "#app/map/MapWindOverlay.tsx";
import { useMapState } from "#app/map/mapState.ts";
import { focusMapAt } from "#app/map/navigation.ts";
import { useCurrentMinute } from "#app/map/useCurrentMinute.ts";
import { useDirectionMode } from "#app/map/useDirectionMode.ts";
import { useErrorLogging } from "#app/map/useErrorLogging.ts";
import { useFullWindow } from "#app/map/useFullWindow.ts";
import { useJumpRun } from "#app/map/useJumpRun.ts";
import { useJumpRunLayers } from "#app/map/useJumpRunLayers.ts";
import { useLeafletMap } from "#app/map/useLeafletMap.ts";
import { useMapGestures } from "#app/map/useMapGestures.ts";
import { useShareMap } from "#app/map/useShareMap.ts";
import { useStationMarker } from "#app/map/useStationMarker.tsx";
import { getWindLevelOptions } from "#app/map/windLevelOptions.tsx";
import { t } from "#app/i18n/index.ts";
import { cn } from "#app/shared/cn.ts";
import {
    ERRORS,
    FORECAST_COORDINATES,
    NAME,
    STATION_COORDINATES,
    STATION_NAME,
    weatherSourceLabel,
} from "#app/weather/state.ts";
import { mapSectionClass } from "#app/map/mapSection.ts";
import { WIDE_MAP_CONTROLS } from "#app/map/controlStyles.ts";
import { useRef } from "preact/hooks";

/** Fills the card, the whole window or the mobile view. Queried by the controls inside. */
function frameClass(mobile: boolean, fullWindow: boolean) {
    if (mobile) {
        return "map-frame full-window @container/dropzone-map relative isolate flex min-h-0 w-full flex-1 flex-col overflow-hidden bg-surface";
    }

    return cn(
        "map-frame @container/dropzone-map isolate overflow-hidden",
        fullWindow
            ? "full-window fixed inset-0 z-2000 flex w-full flex-col bg-surface"
            : "relative mx-[calc(-1*var(--panel-padding))] mb-[calc(-1*var(--panel-padding))] w-[calc(100%+2*var(--panel-padding))] rounded-b-panel",
    );
}

/** Brighter colors for everything drawn over dark satellite images. */
const SATELLITE_COLORS = [
    "[--color-map-direction:var(--color-map-satellite-direction)]",
    "[--color-map-first-jumper:var(--color-map-satellite-first-jumper)]",
    "[--color-map-last-jumper:var(--color-map-satellite-last-jumper)]",
    "[--color-map-drift:var(--color-map-satellite-drift)]",
    "[--color-map-canopy-reach:var(--color-map-satellite-first-jumper)]",
    "[--color-map-wingsuit-reach:var(--color-map-satellite-drift)]",
];

const DIRECTION_SETTING =
    "direction-setting [--map-direction-color:var(--color-map-direction)]";

/**
 * Leaflet adds its own classes to this element, so this must stay constant:
 * a change would make Preact overwrite them.
 */
const LEAFLET_CONTAINER = cn(
    "DropzoneMapLayers dz-map relative min-h-[440px] bg-surface-hover",
    "in-[.full-window]:min-h-0 in-[.full-window]:flex-1",
    "aiming:cursor-crosshair aiming:after:pointer-events-none aiming:after:absolute aiming:after:inset-0 aiming:after:z-350 aiming:after:bg-surface aiming:after:opacity-55",
);

export function DropzoneMap() {
    const containerRef = useRef<HTMLDivElement>(null);
    const coordinates = FORECAST_COORDINATES.value;
    const stationCoordinates = STATION_COORDINATES.value;
    const name = NAME.value ?? "DZ";
    const { share, shareError } = useShareMap();
    const directionMode = useDirectionMode();
    const { placingDirection, leaveDirectionMode } = directionMode;

    const [satellite, setSatellite] = useMapState(
        "map_satellite",
        false,
        (value) => typeof value === "boolean",
    );

    const [selectedWindId, setSelectedWindId] = useMapState(
        "map_wind",
        "average",
        (value) => typeof value === "string",
    );

    const { mobile, fullWindow, expanded, shown, toggleExpanded } =
        useFullWindow(placingDirection, leaveDirectionMode);

    const now = useCurrentMinute();

    const {
        leafletInstance,
        leafletRef,
        mapVisible,
        draggingMap,
        touchZoomingMap,
        zoom,
    } = useLeafletMap({
        containerRef,
        coordinates,
        fullWindow,
        placingDirection,
        satellite,
        onCreate: leaveDirectionMode,
    });

    useStationMarker(leafletInstance, leafletRef, satellite);

    const jumpRun = useJumpRun({
        leafletInstance,
        leafletRef,
        fullWindow,
        now,
        leaveDirectionMode,
    });

    const draggingDirection = useMapGestures(
        leafletInstance,
        leafletRef,
        placingDirection,
        leaveDirectionMode,
        jumpRun,
    );

    const driftMissing = useJumpRunLayers(
        leafletInstance,
        leafletRef,
        containerRef,
        satellite,
        jumpRun,
    );

    const {
        jumpRunSettings,
        jumpers,
        nextJumper,
        ground,
        automaticJumpRun,
        automaticRunMissing,
        jumpRunError,
        placementUnavailable,
    } = jumpRun;

    const displayedWinds = getDisplayedWinds(
        jumpRun,
        [...jumpers, nextJumper].map((jumper) => jumper.openingHeight),
        jumpRunSettings.exitHeight,
    );

    const selectedWind =
        displayedWinds.find((wind) => wind.id === selectedWindId) ??
        jumpRun.averageWind;

    const driftError = driftMissing ? t("map.driftUnavailable") : "";
    // A missing automatic run is explained in the heading only.
    const viewportJumpRunError = automaticRunMissing ? "" : jumpRunError;

    const fullWindowErrors = [
        ...ERRORS.value,
        driftError,
        jumpRunError,
        shareError,
    ].filter((error) => error !== "");

    useErrorLogging(driftError, jumpRunError, shareError, automaticRunMissing);

    const focusStation = () => {
        focusMapAt(stationCoordinates);
    };

    return (
        <section
            class={cn("DropzoneMap", mapSectionClass())}
            id="dropzone-map"
            aria-label={t("map.region")}
        >
            {mobile && expanded ? null : (
                <MapHeading
                    compact={mobile}
                    automaticJumpRun={automaticJumpRun}
                    onAutomaticJumpRunChange={jumpRun.changeAutomaticJumpRun}
                    weatherSource={
                        ground ? weatherSourceLabel(ground.source) : null
                    }
                    jumpRunError={jumpRunError}
                />
            )}
            <div
                class={cn(
                    "map-layout",
                    mobile
                        ? "flex min-h-0 flex-1 flex-col"
                        : "grid grid-cols-1 gap-4",
                )}
            >
                <div
                    class={cn(
                        frameClass(mobile, fullWindow),
                        satellite && SATELLITE_COLORS,
                        placingDirection && DIRECTION_SETTING,
                        draggingMap && "map-dragging",
                        touchZoomingMap && "map-zooming",
                    )}
                    data-map-layer={satellite ? "satellite" : "street"}
                >
                    <MapToolbar
                        jumpRun={jumpRun}
                        directionMode={directionMode}
                        leafletInstance={leafletInstance}
                        satellite={satellite}
                        fullWindow={fullWindow}
                        mobile={mobile}
                        expanded={expanded}
                        errors={fullWindowErrors}
                        windLevels={{
                            levels: getWindLevelOptions(
                                displayedWinds,
                                selectedWind.id,
                            ),
                            onSelect: setSelectedWindId,
                        }}
                        selectedWindDirection={getAimableDirection(
                            selectedWind,
                        )}
                        onShare={share}
                        onToggleExpanded={toggleExpanded}
                    />
                    <div
                        class={cn(
                            "map-viewport relative isolate overflow-hidden",
                            WIDE_MAP_CONTROLS,
                            fullWindow &&
                                "flex min-h-0 flex-1 [container:fullscreen-map/size]",
                            mapVisible && shown
                                ? "map-visible"
                                : "[--animation-play-state:paused]",
                            placingDirection && DIRECTION_SETTING,
                        )}
                    >
                        {!expanded ? (
                            <MapErrors
                                driftError={driftError}
                                jumpRunError={viewportJumpRunError}
                                shareError={shareError}
                                landingUnavailable={
                                    placementUnavailable === "landing"
                                }
                            />
                        ) : null}
                        {placingDirection ? (
                            <DirectionOverlay dragging={draggingDirection} />
                        ) : null}
                        <div
                            class={LEAFLET_CONTAINER}
                            ref={containerRef}
                            style={{
                                touchAction:
                                    fullWindow || placingDirection
                                        ? "none"
                                        : "pan-y",
                            }}
                            role="region"
                            aria-label={t("map.onMap", name)}
                        >
                            {!coordinates
                                ? t("common.waitingCoordinates")
                                : null}
                        </div>
                        {coordinates && shown ? (
                            <MapWindOverlay
                                wind={selectedWind}
                                satellite={satellite}
                            />
                        ) : null}
                        {fullWindow ? <MapCloudSummary /> : null}
                        {fullWindow ? <MapCompass /> : null}
                        <MapNavigationControls
                            fullWindow={fullWindow}
                            map={leafletInstance}
                            zoom={zoom}
                            satellite={satellite}
                            onToggleSatellite={() =>
                                setSatellite((value) => !value)
                            }
                            disabled={placingDirection}
                            canFit={jumpRun.canFitView}
                            onFit={() => jumpRun.fitView(true)}
                            canFocusStation={
                                !!stationCoordinates && !!STATION_NAME.value
                            }
                            onFocusStation={focusStation}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
