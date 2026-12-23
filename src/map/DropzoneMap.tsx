import "./leaflet.css";
import "./DropzoneMap.css";
import {
    getAimableDirection,
    getDisplayedWinds,
} from "#app/map/displayedWinds.ts";
import { driftCoordinates } from "#app/map/freefall.ts";
import { FreefallToolbar } from "#app/map/FreefallToolbar.tsx";
import { MapCloudSummary } from "#app/map/MapCloudSummary.tsx";
import { MapCompass } from "#app/map/MapCompass.tsx";
import { MapHelp } from "#app/map/MapHelp.tsx";
import { MapNavigationControls } from "#app/map/MapNavigationControls.tsx";
import { MapWindOverlay } from "#app/map/MapWindOverlay.tsx";
import { useMapState } from "#app/map/mapState.ts";
import { focusMapAt } from "#app/map/navigation.ts";
import { ReachAreas } from "#app/map/ReachAreas.tsx";
import { useFullWindow } from "#app/map/useFullWindow.ts";
import { useJumpRun } from "#app/map/useJumpRun.ts";
import { useJumpRunLayers } from "#app/map/useJumpRunLayers.ts";
import { useLeafletMap } from "#app/map/useLeafletMap.ts";
import { useMapGestures } from "#app/map/useMapGestures.ts";
import { useStationMarker } from "#app/map/useStationMarker.tsx";
import { WindBarb, windBarbKnots } from "#app/map/WindBarb.tsx";
import { windReading } from "#app/map/windReading.tsx";
import { t } from "#app/i18n/index.ts";
import { cx } from "#app/shared/cx.ts";
import { CheckboxField } from "#app/shared/FormFields.tsx";
import { Help } from "#app/shared/Help.tsx";
import { getQs, navigateQs } from "#app/state/query.ts";
import { DataSource } from "#app/weather/DataSource.tsx";
import {
    ERRORS,
    FORECAST_COORDINATES,
    NAME,
    STATION_COORDINATES,
    STATION_NAME,
    weatherSourceLabel,
} from "#app/weather/state.ts";
import { latLng } from "leaflet";
import { useEffect, useRef, useState } from "preact/hooks";

export function DropzoneMap() {
    const containerRef = useRef<HTMLDivElement>(null);
    const coordinates = FORECAST_COORDINATES.value;
    const stationCoordinates = STATION_COORDINATES.value;
    const name = NAME.value ?? "DZ";
    const [shareError, setShareError] = useState("");
    const [now, setNow] = useState(Date.now());
    const [placingDirection, setPlacingDirection] = useState(false);
    const leaveDirectionMode = () => setPlacingDirection(false);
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

    useEffect(() => {
        const timer = setInterval(() => setNow(Date.now()), 60_000);
        return () => clearInterval(timer);
    }, []);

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
        jumpRunStart,
        jumpRunSettings,
        jumpRunVelocity,
        jumpers,
        nextJumper,
        jumperCount,
        jumperStarts,
        openingPositions,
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
    const selectedWindDirection = getAimableDirection(selectedWind);
    const windLevels = displayedWinds.map((wind) => {
        const reading = windReading(wind);
        return {
            id: wind.id,
            heightLabel:
                wind.id === "ground"
                    ? "0 m"
                    : wind.label.replace(/^≈ /, "").replace("-", "–\n"),
            altitudeTooltip: wind.altitudeTooltip,
            label: wind.label,
            text: reading.text,
            speedLabel: reading.speedLabel,
            knots: windBarbKnots(wind.speed),
            arrow: reading.graphic,
            graphic: <WindBarb speed={wind.speed} direction={wind.direction} />,
            selected: wind.id === selectedWind.id,
        };
    });

    const driftError = driftMissing ? t("map.driftUnavailable") : "";
    const fullWindowErrors = [
        ...ERRORS.value,
        driftError,
        jumpRunError,
        shareError,
    ].filter((error) => error !== "");
    const previousErrorsRef = useRef([] as string[]);
    useEffect(() => {
        const errors = [
            driftError,
            automaticRunMissing ? "" : jumpRunError,
            shareError,
        ].filter((error) => error !== "");
        // Log each error when it appears, without repeating it on every drag frame.
        for (const error of errors)
            if (!previousErrorsRef.current.includes(error))
                console.error(error);
        previousErrorsRef.current = errors;
    }, [driftError, jumpRunError, shareError, automaticRunMissing]);

    const reach = {
        map: leafletInstance,
        target: jumpRun.runLandingTarget,
        winds: jumpRun.canopyWinds,
        openingHeights: (jumpers.length ? jumpers : [nextJumper]).map(
            (jumper) => jumper.openingHeight,
        ),
        settings: jumpRunSettings,
        satellite,
    };

    const share = async () => {
        setShareError("");
        const url = new URL(location.href);
        url.search = getQs({ map_full_window: "true" });
        try {
            await navigator.share({ url: url.href });
        } catch (error) {
            if (!(error instanceof DOMException && error.name === "AbortError"))
                setShareError(t("map.shareFailed"));
        }
    };

    return (
        <section
            class="DropzoneMap p-panel"
            id="dropzone-map"
            aria-label={t("map.region")}
        >
            <div class="card-heading">
                <h2>
                    {t("map.title")}
                    <Help id="map-wind-help" wide={true}>
                        <MapHelp />
                    </Help>
                </h2>
                <CheckboxField
                    class="automatic-jump-run text-rem-0-8"
                    label={t("map.automaticUpdate")}
                    checked={automaticJumpRun}
                    onCheckedChange={jumpRun.changeAutomaticJumpRun}
                />
                <DataSource
                    sources={[
                        "Open-Meteo",
                        ground ? weatherSourceLabel(ground.source) : null,
                    ]}
                />
                {jumpRunError ? (
                    <p
                        class="jump-run-header-error text-rem-0-75 m-0"
                        role="status"
                    >
                        {jumpRunError}
                    </p>
                ) : null}
            </div>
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
                    <FreefallToolbar
                        wingsuitReach={
                            <ReachAreas kind="wingsuit" {...reach} />
                        }
                        canopyReach={<ReachAreas {...reach} />}
                        fullWindow={fullWindow}
                        errors={fullWindowErrors}
                        automaticJumpRun={automaticJumpRun}
                        onAutomaticJumpRunChange={
                            jumpRun.changeAutomaticJumpRun
                        }
                        canPosition={jumpRun.canPositionAutomatic}
                        onPosition={() =>
                            jumpRun.positionAutomaticJumpRun(true)
                        }
                        onShare={share}
                        onToggleFullWindow={() =>
                            setFullWindow((expanded) => !expanded)
                        }
                        openingDistances={jumpRun.openingDistances}
                        freefallDistances={openingPositions.map(
                            (opening, index) => {
                                const exit = jumperStarts[index];
                                return exit && opening
                                    ? exit.distanceTo(opening)
                                    : null;
                            },
                        )}
                        canopyDistances={jumpRun.canopyOffsets.map(
                            (offset, index) => {
                                const opening = openingPositions[index];
                                return opening && offset
                                    ? opening.distanceTo(
                                          latLng(
                                              driftCoordinates(opening, offset),
                                          ),
                                      )
                                    : null;
                            },
                        )}
                        jumpRunLengthMeters={
                            jumpRunStart && jumpRunVelocity && jumperCount > 0
                                ? Math.hypot(
                                      jumpRunVelocity.ground.east,
                                      jumpRunVelocity.ground.north,
                                  ) *
                                  jumpRunSettings.separationSeconds *
                                  (jumperCount - 1)
                                : null
                        }
                        jumpRun={{
                            settings: jumpRunSettings,
                            defaultJumperCount: jumpRun.defaultJumperCount,
                            jumpers,
                            nextJumper,
                            onNextJumperChange: jumpRun.setNextJumper,
                            onJumpersChange: jumpRun.applyJumpers,
                            onChange: jumpRun.applyJumpRunSettings,
                            onDefaultJumperCountChange: (count) =>
                                navigateQs(
                                    { default_jump_group_count: String(count) },
                                    { replace: true },
                                ),
                            directionActive: placingDirection,
                            canAim: !!jumpRunStart,
                            selectedWindDirection,
                            onResetDirection: () => {
                                setPlacingDirection(false);
                                jumpRun.applyJumpRunSettings({
                                    ...jumpRunSettings,
                                    direction: jumpRun.intoWindDirection,
                                });
                            },
                            onToggleDirection: () => {
                                setPlacingDirection((active) => !active);
                            },
                            onAdd: () =>
                                jumpRun.applyJumpers([
                                    ...jumpers,
                                    { ...nextJumper },
                                ]),
                        }}
                        windLevels={{
                            levels: windLevels,
                            onSelect: setSelectedWindId,
                        }}
                        arrowCount={jumpRunStart ? Math.max(1, jumperCount) : 0}
                        onClear={jumpRun.clear}
                        onUndo={jumpRun.undo}
                    />
                    <div
                        class={cx(
                            "map-viewport",
                            mapVisible && "map-visible",
                            placingDirection && "direction-setting",
                        )}
                    >
                        {!fullWindow &&
                        (driftError ||
                            (!automaticRunMissing && jumpRunError) ||
                            shareError) ? (
                            <div class="map-errors text-rem-0-75" role="status">
                                {driftError ? (
                                    <p class="freefall-drift-summary">
                                        {driftError}
                                    </p>
                                ) : null}
                                {!automaticRunMissing && jumpRunError ? (
                                    <p
                                        class={cx(
                                            "jump-run-unavailable",
                                            placementUnavailable ===
                                                "landing" &&
                                                "automatic-run-unavailable",
                                        )}
                                    >
                                        {jumpRunError}
                                    </p>
                                ) : null}
                                {shareError ? <p>{shareError}</p> : null}
                            </div>
                        ) : null}
                        {placingDirection ? (
                            <>
                                {!draggingDirection ? (
                                    <div
                                        class="direction-hint text-rem-0-8 py-2 px-3"
                                        role="status"
                                    >
                                        {t("map.directionPrompt")}
                                    </div>
                                ) : null}
                                <svg
                                    class="direction-border"
                                    aria-hidden="true"
                                >
                                    <rect x="1.5" y="1.5" />
                                </svg>
                            </>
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
                            onFocusStation={() => {
                                void focusMapAt(stationCoordinates, {
                                    scroll: false,
                                });
                            }}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
