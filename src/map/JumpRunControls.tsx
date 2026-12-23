import "./JumpRunControls.css";
import { DropdownMenu } from "#app/shared/DropdownMenu.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { t } from "#app/i18n/index.ts";
import type { ComponentChildren } from "preact";
import type { JumpRunControlsProps } from "#app/map/JumpRunSettingsButton.tsx";

interface JumpRunPositionControlsProps extends JumpRunControlsProps {
    arrowCount: number;
    onUndo: () => void;
    canPosition: boolean;
    onPosition: () => void;
    children?: ComponentChildren;
}

export function JumpRunControls({
    settings,
    canPosition,
    onPosition,
    directionActive,
    canAim,
    selectedWindDirection,
    onToggleDirection,
    onResetDirection,
    onAdd,
    onUndo,
    arrowCount,
    onChange,
    children,
}: JumpRunPositionControlsProps) {
    return (
        <div class="JumpRunControls jump-run-controls text-rem-0-8">
            <ToolbarButton
                label={t("toolbar.positionJumpRun")}
                icon="location"
                disabled={!canPosition}
                onClick={onPosition}
            />
            {children}
            <DropdownMenu
                id="jump-run-direction-menu"
                label={t("settings.jumpRunDirection")}
                icon="heading"
                size={24}
                pressed={directionActive}
                items={[
                    {
                        label: t("settings.setJumpRunDirection"),
                        icon: "heading",
                        size: 20,
                        pressed: directionActive,
                        disabled: !canAim,
                        onSelect: onToggleDirection,
                    },
                    {
                        label: t("settings.turnJumpRunIntoWind"),
                        icon: "wind",
                        disabled: !canAim || selectedWindDirection === null,
                        onSelect: () => {
                            if (selectedWindDirection === null) return;
                            onChange({
                                ...settings,
                                direction: selectedWindDirection,
                            });
                        },
                    },
                    {
                        label: t("settings.rotateJumpRunCounterclockwise"),
                        icon: "rotateCounterclockwise",
                        size: 20,
                        disabled: !canAim,
                        closeOnSelect: false,
                        onSelect: () =>
                            onChange({
                                ...settings,
                                direction: (settings.direction + 270) % 360,
                            }),
                    },
                    {
                        label: t("settings.rotateJumpRunClockwise"),
                        icon: "rotateClockwise",
                        size: 20,
                        disabled: !canAim,
                        closeOnSelect: false,
                        onSelect: () =>
                            onChange({
                                ...settings,
                                direction: (settings.direction + 90) % 360,
                            }),
                    },
                    {
                        label: t("settings.resetJumpRunDirection"),
                        icon: "undo",
                        disabled: !canAim,
                        onSelect: onResetDirection,
                    },
                ]}
            />
            <div
                class="jumper-actions"
                role="group"
                aria-label={t("settings.jumpers")}
            >
                <ToolbarButton
                    label={t("settings.addJumper")}
                    icon="plus"
                    onClick={onAdd}
                />
                <ToolbarButton
                    label={t("toolbar.removeJumper")}
                    icon="minus"
                    class="undo-arrow"
                    disabled={arrowCount === 0}
                    onClick={onUndo}
                />
            </div>
        </div>
    );
}
