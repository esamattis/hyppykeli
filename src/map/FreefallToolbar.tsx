import { cn } from "#app/shared/cn.ts";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { t } from "#app/i18n/index.ts";
import { JumpRunControls } from "#app/map/JumpRunControls.tsx";
import { JumpRunSettingsButton } from "#app/map/JumpRunSettingsButton.tsx";
import { MapErrorsDialog } from "#app/map/MapErrorsDialog.tsx";
import { ToolbarSummaryValues } from "#app/map/ToolbarSummaryValues.tsx";
import { ToolbarWindLevels } from "#app/map/ToolbarWindLevels.tsx";
import { ToolbarWindowActions } from "#app/map/ToolbarWindowActions.tsx";
import { useId, useRef } from "preact/hooks";
import type { ComponentChildren } from "preact";
import type { JumpRunControlsProps } from "#app/map/JumpRunSettingsButton.tsx";
import type { ToolbarWindLevel } from "#app/map/ToolbarWindLevels.tsx";
import { WIDE_MAP_CONTROLS } from "#app/map/controlStyles.ts";
import { TOOLBAR_CONTROL } from "#app/map/JumpRunControls.tsx";

interface FreefallToolbarProps {
    errors: string[];
    automaticJumpRun: boolean;
    onAutomaticJumpRunChange: (checked: boolean) => void;
    canPosition: boolean;
    onPosition: () => void;
    fullWindow: boolean;
    mobile: boolean;
    expanded: boolean;
    onToggleExpanded: () => void;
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

export function FreefallToolbar({
    fullWindow,
    mobile,
    expanded,
    errors,
    automaticJumpRun,
    onAutomaticJumpRunChange,
    onToggleExpanded,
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
    // Outside the full window the page lists errors itself.
    const showErrors = fullWindow && errors.length > 0;

    return (
        <div
            class={cn(
                "FreefallToolbar freefall-toolbar border-b border-border bg-surface-soft",
                WIDE_MAP_CONTROLS,
            )}
            role="group"
            aria-label={t("toolbar.freefallValues")}
        >
            <div class="toolbar-controls pointer-events-none absolute inset-x-3 bottom-[calc(28px+env(safe-area-inset-bottom))] z-800 flex flex-wrap items-center justify-start gap-1.5 map-busy:invisible @max-[361px]/dropzone-map:inset-x-2 @max-[361px]/dropzone-map:gap-1">
                <JumpRunControls
                    {...jumpRun}
                    canPosition={canPosition}
                    onPosition={onPosition}
                    arrowCount={arrowCount}
                    onUndo={onUndo}
                />
                <div class="toolbar-map-actions flex flex-none items-center gap-1">
                    <ToolbarButton
                        label={t("toolbar.removeJumpRun")}
                        icon="trash"
                        class={cn("clear-arrows", TOOLBAR_CONTROL)}
                        disabled={arrowCount === 0}
                        onClick={onClear}
                    />
                </div>
            </div>
            <div class="toolbar-summary flex items-center gap-2 border-t border-border px-3 py-1">
                <JumpRunSettingsButton {...jumpRun} />
                <ToolbarSummaryValues
                    jumperCount={jumpRun.jumpers.length}
                    jumpRunLengthMeters={jumpRunLengthMeters}
                    openingDistances={openingDistances}
                    freefallDistances={freefallDistances}
                    canopyDistances={canopyDistances}
                    canopyReach={canopyReach}
                    wingsuitReach={wingsuitReach}
                />
                <ToolbarWindowActions
                    mobile={mobile}
                    expanded={expanded}
                    automaticJumpRun={automaticJumpRun}
                    onAutomaticJumpRunChange={onAutomaticJumpRunChange}
                    onShare={onShare}
                    showErrorButton={showErrors}
                    onShowErrors={() => errorDialogRef.current?.showModal()}
                    onToggleExpanded={onToggleExpanded}
                />
            </div>
            {showErrors ? (
                <MapErrorsDialog
                    dialogRef={errorDialogRef}
                    titleId={errorDialogTitleId}
                    errors={errors}
                />
            ) : null}
            <ToolbarWindLevels
                levels={windLevels.levels}
                onSelect={windLevels.onSelect}
            />
        </div>
    );
}
