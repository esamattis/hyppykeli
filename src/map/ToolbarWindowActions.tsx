import { CheckboxField } from "#app/shared/FormFields.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { t } from "#app/i18n/index.ts";

interface ToolbarWindowActionsProps {
    mobile: boolean;
    /** Full window on desktop, full screen on mobile. */
    expanded: boolean;
    automaticJumpRun: boolean;
    onAutomaticJumpRunChange: (checked: boolean) => void;
    onShare: () => void;
    showErrorButton: boolean;
    onShowErrors: () => void;
    onToggleExpanded: () => void;
}

function toggleLabel(mobile: boolean, expanded: boolean) {
    if (mobile) {
        return t(expanded ? "fullscreen.exit" : "fullscreen.enter");
    }

    return t(expanded ? "toolbar.restoreMap" : "toolbar.expandMap");
}

export function ToolbarWindowActions({
    mobile,
    expanded,
    automaticJumpRun,
    onAutomaticJumpRunChange,
    onShare,
    showErrorButton,
    onShowErrors,
    onToggleExpanded,
}: ToolbarWindowActionsProps) {
    const canShare = typeof navigator.share === "function";

    return (
        <div class="toolbar-window-actions ml-auto flex shrink-0 gap-1.5">
            {expanded && !mobile && (
                <CheckboxField
                    class="toolbar-automatic-jump-run shrink-0 text-xs whitespace-nowrap"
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
                    class="toolbar-error text-danger"
                    hasPopup="dialog"
                    controls="map-errors-dialog"
                    onClick={onShowErrors}
                />
            ) : null}
            <ToolbarButton
                label={toggleLabel(mobile, expanded)}
                showTooltip={false}
                icon={expanded ? "collapse" : "expand"}
                size={20}
                class="window-toggle shrink-0"
                pressed={expanded}
                onClick={onToggleExpanded}
            />
        </div>
    );
}
