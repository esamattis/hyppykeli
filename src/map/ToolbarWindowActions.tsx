import { CheckboxField } from "#app/shared/FormFields.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { t } from "#app/i18n/index.ts";

interface ToolbarWindowActionsProps {
    fullWindow: boolean;
    automaticJumpRun: boolean;
    onAutomaticJumpRunChange: (checked: boolean) => void;
    onShare: () => void;
    showErrorButton: boolean;
    onShowErrors: () => void;
    onToggleFullWindow: () => void;
}

export function ToolbarWindowActions({
    fullWindow,
    automaticJumpRun,
    onAutomaticJumpRunChange,
    onShare,
    showErrorButton,
    onShowErrors,
    onToggleFullWindow,
}: ToolbarWindowActionsProps) {
    const canShare = typeof navigator.share === "function";

    const toggleLabel = fullWindow
        ? t("toolbar.restoreMap")
        : t("toolbar.expandMap");

    return (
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
                disabled={!canShare}
                onClick={onShare}
            />
            {showErrorButton ? (
                <ToolbarButton
                    label={t("toolbar.errors")}
                    icon="warning"
                    class="toolbar-error"
                    hasPopup="dialog"
                    controls="map-errors-dialog"
                    onClick={onShowErrors}
                />
            ) : null}
            <ToolbarButton
                label={toggleLabel}
                showTooltip={false}
                icon={fullWindow ? "collapse" : "expand"}
                size={20}
                class="window-toggle"
                pressed={fullWindow}
                onClick={onToggleFullWindow}
            />
        </div>
    );
}
