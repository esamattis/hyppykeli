import "./leaflet.css";
import "./DropzoneMap.css";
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
import { cx } from "#app/shared/cx.ts";
import {
    ERRORS,
    FORECAST_COORDINATES,
    NAME,
    STATION_COORDINATES,
    STATION_NAME,
    weatherSourceLabel,
} from "#app/weather/state.ts";
import { useRef } from "preact/hooks";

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

    const [fullWindow, setFullWindow] = useFullWindow(
        placingDirection,
        leaveDirectionMode,
    );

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
        void focusMapAt(stationCoordinates, { scroll: false });
    };

    return (
        <section
            class="DropzoneMap p-panel"
            id="dropzone-map"
            aria-label={t("map.region")}
        >
            <MapHeading
                automaticJumpRun={automaticJumpRun}
                onAutomaticJumpRunChange={jumpRun.changeAutomaticJumpRun}
                weatherSource={
                    ground ? weatherSourceLabel(ground.source) : null
                }
                jumpRunError={jumpRunError}
            />
            <div class="map-layout">
                <div
                    class={cx(
                        "map-frame",
                        fullWindow && "full-window",
                        placingDirection && "direction-setting",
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
                        onToggleFullWindow={() =>
                            setFullWindow((expanded) => !expanded)
                        }
                    />
                    <div
                        class={cx(
                            "map-viewport",
                            mapVisible && "map-visible",
                            placingDirection && "direction-setting",
                        )}
                    >
                        {!fullWindow ? (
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
                            class="DropzoneMapLayers dz-map DropzoneMap-end"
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
                        {coordinates ? (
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
