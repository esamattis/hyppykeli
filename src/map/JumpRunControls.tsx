import { cn } from "#app/shared/cn.ts";
import { DropdownMenu } from "#app/shared/DropdownMenu.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { t } from "#app/i18n/index.ts";
import type { ComponentChildren } from "preact";
import type { JumpRunControlsProps } from "#app/map/JumpRunSettingsButton.tsx";
import { CONTROL_BOX, MAP_CONTROL } from "#app/map/controlStyles.ts";

interface JumpRunPositionControlsProps extends JumpRunControlsProps {
    arrowCount: number;
    onUndo: () => void;
    canPosition: boolean;
    onPosition: () => void;
    children?: ComponentChildren;
}

/** The surrounding toolbar lets touches through to the map; buttons do not. */
export const TOOLBAR_CONTROL = `pointer-events-auto shrink-0 ${MAP_CONTROL}`;

const JUMPER_BUTTON =
    "rounded-none first:rounded-l-sm last:rounded-r-sm hover:bg-map-control-hover";

type DirectionMenuProps = Pick<
    JumpRunControlsProps,
    | "settings"
    | "onChange"
    | "directionActive"
    | "canAim"
    | "selectedWindDirection"
    | "onToggleDirection"
    | "onResetDirection"
>;

function DirectionMenu({
    settings,
    onChange,
    directionActive,
    canAim,
    selectedWindDirection,
    onToggleDirection,
    onResetDirection,
}: DirectionMenuProps) {
    const canTurnIntoWind = canAim && selectedWindDirection !== null;

    const setDirection = (direction: number) => {
        onChange({ ...settings, direction });
    };

    const turnIntoWind = () => {
        if (selectedWindDirection === null) {
            return;
        }

        setDirection(selectedWindDirection);
    };

    const rotate = (degrees: number) => {
        setDirection((settings.direction + degrees) % 360);
    };

    return (
        <DropdownMenu
            id="jump-run-direction-menu"
            label={t("settings.jumpRunDirection")}
            triggerClass={TOOLBAR_CONTROL}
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
                    disabled: !canTurnIntoWind,
                    onSelect: turnIntoWind,
                },
                {
                    label: t("settings.rotateJumpRunCounterclockwise"),
                    icon: "rotateCounterclockwise",
                    size: 20,
                    disabled: !canAim,
                    closeOnSelect: false,
                    onSelect: () => rotate(270),
                },
                {
                    label: t("settings.rotateJumpRunClockwise"),
                    icon: "rotateClockwise",
                    size: 20,
                    disabled: !canAim,
                    closeOnSelect: false,
                    onSelect: () => rotate(90),
                },
                {
                    label: t("settings.resetJumpRunDirection"),
                    icon: "undo",
                    disabled: !canAim,
                    onSelect: onResetDirection,
                },
            ]}
        />
    );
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
        <div class="JumpRunControls jump-run-controls flex flex-none flex-wrap items-center gap-1 text-xs">
            <ToolbarButton
                label={t("toolbar.positionJumpRun")}
                icon="location"
                class={TOOLBAR_CONTROL}
                disabled={!canPosition}
                onClick={onPosition}
            />
            {children}
            <DirectionMenu
                settings={settings}
                onChange={onChange}
                directionActive={directionActive}
                canAim={canAim}
                selectedWindDirection={selectedWindDirection}
                onToggleDirection={onToggleDirection}
                onResetDirection={onResetDirection}
            />
            <div
                class={cn(
                    "jumper-actions pointer-events-auto flex shrink-0",
                    CONTROL_BOX,
                )}
                role="group"
                aria-label={t("settings.jumpers")}
            >
                <ToolbarButton
                    label={t("settings.addJumper")}
                    icon="plus"
                    class={JUMPER_BUTTON}
                    onClick={onAdd}
                />
                <ToolbarButton
                    label={t("toolbar.removeJumper")}
                    icon="minus"
                    class={cn("undo-arrow", JUMPER_BUTTON)}
                    disabled={arrowCount === 0}
                    onClick={onUndo}
                />
            </div>
        </div>
    );
}
