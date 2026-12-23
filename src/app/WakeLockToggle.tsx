import { cn } from "#app/shared/cn.ts";
import {
    WAKE_LOCK_ACTIVE,
    WAKE_LOCK_FAILED,
    WAKE_LOCK_PENDING,
    supportsWakeLock,
    toggleWakeLock,
} from "#app/app/wakeLock.ts";
import { Button } from "#app/shared/Button.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";

interface WakeLockToggleProps {
    compact?: boolean;
    class?: string;
}

export function WakeLockToggle({
    compact = false,
    class: className,
}: WakeLockToggleProps) {
    if (!supportsWakeLock()) {
        return null;
    }

    const label = WAKE_LOCK_FAILED.value
        ? t("wakeLock.error")
        : t(WAKE_LOCK_ACTIVE.value ? "wakeLock.disable" : "wakeLock.enable");

    return (
        <Button
            aria-label={label}
            data-tooltip={label}
            class={cn(
                "WakeLockToggle wake-lock-toggle inline-flex flex-none items-center justify-center border-0 bg-transparent p-0 text-text",
                "hover:bg-surface-hover aria-pressed:text-primary",
                compact ? "compact size-9" : "size-11",
                className,
            )}
            aria-pressed={WAKE_LOCK_ACTIVE.value}
            disabled={WAKE_LOCK_PENDING.value}
            onClick={toggleWakeLock}
        >
            <Icon name="screenAwake" size={compact ? 18 : 20} />
        </Button>
    );
}
