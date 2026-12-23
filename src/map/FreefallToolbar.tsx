import "./FreefallToolbar.css";
import { Icon } from "#app/shared/icons.tsx";
import { Button } from "#app/shared/Button.tsx";
import { Help } from "#app/shared/Help.tsx";
import { Dialog } from "#app/shared/Dialog.tsx";
import { CheckboxField } from "#app/shared/FormFields.tsx";
import { WindBarb } from "#app/map/WindBarb.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { t } from "#app/i18n/index.ts";
import { JumpRunControls } from "#app/map/JumpRunControls.tsx";
import { JumpRunSettingsButton } from "#app/map/JumpRunSettingsButton.tsx";
import { useId, useRef } from "preact/hooks";
import type { ComponentChildren } from "preact";
import type { JumpRunControlsProps } from "#app/map/JumpRunSettingsButton.tsx";

interface ToolbarWindLevel {
    altitudeTooltip?: string;
    heightLabel: string;
    speedLabel: string;
    id: string;
    label: string;
    text: string;
    knots: number | null;
    graphic: ComponentChildren;
    arrow: ComponentChildren;
    selected: boolean;
}

interface FreefallToolbarProps {
    errors: string[];
    automaticJumpRun: boolean;
    onAutomaticJumpRunChange: (checked: boolean) => void;
    canPosition: boolean;
    onPosition: () => void;
    fullWindow: boolean;
    onToggleFullWindow: () => void;
    onShare: () => void;
    jumpRun: JumpRunControlsProps;
    jumpRunLengthMeters: number | null;
    openingDistances: (number | null)[];
    freefallDistances: (number | null)[];
    canopyDistances: (number | null)[];
    canopyReach: ComponentChildren;
    wingsuitReach: ComponentChildren;
    arrowCount: number;
    onClear: () => void;
    onUndo: () => void;
    windLevels: {
        levels: ToolbarWindLevel[];
        onSelect: (id: string) => void;
    };
}

/** Distinct rounded distances retain their first occurrence in exit order. */
function formatDistances(distances: (number | null)[]) {
    return (
        [
            ...new Set(
                distances.map((distance) =>
                    distance === null ? "—" : `${Math.round(distance)} m`,
                ),
            ),
        ].join(" / ") || "—"
    );
}

export function FreefallToolbar({
    fullWindow,
    errors,
    automaticJumpRun,
    onAutomaticJumpRunChange,
    onToggleFullWindow,
    onShare,
    canPosition,
    onPosition,
    arrowCount,
    onClear,
    onUndo,
    jumpRun,
    jumpRunLengthMeters,
    openingDistances,
    freefallDistances,
    canopyDistances,
    canopyReach,
    wingsuitReach,
    windLevels,
}: FreefallToolbarProps) {
    const errorDialogRef = useRef<HTMLDialogElement>(null);
    const errorDialogTitleId = useId();
    return (
        <div
            class="FreefallToolbar freefall-toolbar"
            role="group"
            aria-label={t("toolbar.freefallValues")}
        >
            <div class="toolbar-controls">
                <JumpRunControls
                    {...jumpRun}
                    canPosition={canPosition}
                    onPosition={onPosition}
                    arrowCount={arrowCount}
                    onUndo={onUndo}
                />
                <div class="toolbar-map-actions">
                    <ToolbarButton
                        label={t("toolbar.removeJumpRun")}
                        icon="trash"
                        class="clear-arrows"
                        disabled={arrowCount === 0}
                        onClick={onClear}
                    />
                </div>
            </div>
            <div class="toolbar-summary py-1 px-3">
                <JumpRunSettingsButton {...jumpRun} />
                <div class="toolbar-summary-values text-rem-0-65">
                    <span class="jump-run-summary">
                        <span class="value-label line-legend jump-run-legend">
                            <span class="summary-label">
                                {t("toolbar.jumpRunLength")}
                            </span>
                        </span>
                        <strong
                            class="value-number font-semibold"
                            tabindex={0}
                            data-tooltip={t("toolbar.jumpRunLengthTooltip")}
                        >
                            {jumpRunLengthMeters === null
                                ? "—"
                                : `${Math.round(jumpRunLengthMeters)} m`}
                        </strong>
                    </span>
                    {jumpRun.jumpers.length > 1 && (
                        <span class="opening-distance-summary">
                            <span class="value-label line-legend separation-legend">
                                <Icon name="separation" size={12} />
                                <span class="summary-label">
                                    {t("toolbar.openingDistances")}
                                </span>
                            </span>
                            <strong
                                class="value-number font-semibold"
                                tabindex={0}
                                data-tooltip={t(
                                    "toolbar.openingDistancesTooltip",
                                )}
                            >
                                {formatDistances(openingDistances)}
                            </strong>
                        </span>
                    )}
                    <span class="drift-summaries">
                        <span class="jump-summary">
                            <span class="value-label line-legend">
                                <span class="summary-label">
                                    {t("toolbar.freefallDrift")}
                                </span>
                            </span>
                            <strong
                                class="value-number font-semibold"
                                tabindex={0}
                                data-tooltip={t("toolbar.freefallDriftTooltip")}
                            >
                                {formatDistances(freefallDistances)}
                            </strong>
                        </span>
                        <span class="canopy-drift-summary">
                            <span class="value-label line-legend canopy-drift-legend">
                                <span class="summary-label">
                                    {t("toolbar.canopyDrift")}
                                </span>
                            </span>
                            <strong
                                class="value-number font-semibold"
                                tabindex={0}
                                data-tooltip={t("toolbar.canopyDriftTooltip")}
                            >
                                {formatDistances(canopyDistances)}
                            </strong>
                        </span>
                    </span>
                    {canopyReach} {wingsuitReach}
                </div>
                <div class="toolbar-window-actions ml-auto">
                    {fullWindow && (
                        <CheckboxField
                            class="toolbar-automatic-jump-run text-rem-0-7"
                            label={t("map.automaticUpdate")}
                            checked={automaticJumpRun}
                            onCheckedChange={onAutomaticJumpRunChange}
                        />
                    )}
                    <ToolbarButton
                        label={t("toolbar.shareMap")}
                        icon="share"
                        disabled={typeof navigator.share !== "function"}
                        onClick={onShare}
                    />
                    {fullWindow && errors.length > 0 ? (
                        <ToolbarButton
                            label={t("toolbar.errors")}
                            icon="warning"
                            class="toolbar-error"
                            hasPopup="dialog"
                            controls="map-errors-dialog"
                            onClick={() => errorDialogRef.current?.showModal()}
                        />
                    ) : null}
                    <ToolbarButton
                        label={
                            fullWindow
                                ? t("toolbar.restoreMap")
                                : t("toolbar.expandMap")
                        }
                        showTooltip={false}
                        icon={fullWindow ? "collapse" : "expand"}
                        size={20}
                        class="window-toggle"
                        pressed={fullWindow}
                        onClick={onToggleFullWindow}
                    />
                </div>
            </div>
            {fullWindow && errors.length > 0 ? (
                <Dialog
                    id="map-errors-dialog"
                    dialogRef={errorDialogRef}
                    labelledBy={errorDialogTitleId}
                >
                    <h2 id={errorDialogTitleId}>{t("toolbar.errors")}</h2>
                    <ul class="error-dialog-list" role="alert">
                        {errors.map((error) => (
                            <li>{error}</li>
                        ))}
                    </ul>
                </Dialog>
            ) : null}
            <div class="toolbar-actions">
                <div
                    class="wind-level-icons p-0"
                    role="group"
                    aria-label={t("toolbar.windLevels")}
                >
                    <div class="wind-level-bar">
                        {windLevels.levels.map((level) => (
                            <Button
                                type="button"
                                class="wind-level-choice p-0 pb-0.5"
                                aria-label={`${level.label}: ${level.text}`}
                                aria-pressed={level.selected}
                                onClick={() => windLevels.onSelect(level.id)}
                            >
                                {level.graphic}
                                <span
                                    class="wind-level-speed text-rem-0-5 wind-barb-large:text-rem-0-65 mb-0.5"
                                    aria-hidden="true"
                                >
                                    {level.speedLabel}
                                </span>
                                <span
                                    class="wind-level-height text-rem-0-5 wind-barb-large:text-rem-0-65"
                                    aria-hidden="true"
                                >
                                    {level.heightLabel}
                                </span>
                            </Button>
                        ))}
                    </div>
                    <Help
                        id="wind-barb-help"
                        wide={true}
                        label={t("map.windBarbHelpTitle")}
                    >
                        <h3>{t("map.currentWinds")}</h3>
                        <div class="wind-profile">
                            <ul>
                                {windLevels.levels.map((level) => (
                                    <li class="wind-level" key={level.id}>
                                        {level.arrow}
                                        <div class="wind-level-reading">
                                            <strong
                                                tabindex={
                                                    level.altitudeTooltip
                                                        ? 0
                                                        : undefined
                                                }
                                                data-tooltip={
                                                    level.altitudeTooltip
                                                }
                                            >
                                                {level.label}
                                            </strong>
                                            <div>{level.text}</div>
                                        </div>
                                        <div class="wind-level-knots text-rem-1-5">
                                            {level.graphic}
                                            {level.knots === null ? null : (
                                                <span>{`${level.knots} kt`}</span>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <h3>{t("map.windBarbHelpTitle")}</h3>
                        <p>{t("map.windBarbDirectionHelp")}</p>
                        <p>{t("map.windBarbSpeedHelp")}</p>
                        <p class="wind-barb-legend">
                            <WindBarb speed={2.572222} direction={0} />
                            {t("map.windBarbHalfHelp")}
                        </p>
                        <p class="wind-barb-legend">
                            <WindBarb speed={5.144444} direction={0} />
                            {t("map.windBarbFullHelp")}
                        </p>
                        <p class="wind-barb-legend">
                            <WindBarb speed={25.72222} direction={0} />
                            {t("map.windBarbFlagHelp")}
                        </p>
                        <p class="wind-barb-legend">
                            <WindBarb speed={7.716666} direction={0} />
                            {t("map.windBarbCombinedHelp")}
                        </p>
                        <p class="wind-barb-legend">
                            <WindBarb speed={0} direction={null} />
                            {t("map.windBarbCalmHelp")}
                        </p>
                        <p class="wind-barb-legend">
                            <WindBarb speed={null} direction={null} />
                            {t("map.windBarbMissingHelp")}
                        </p>
                    </Help>
                </div>
            </div>
        </div>
    );
}
