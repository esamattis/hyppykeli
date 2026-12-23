import "./WakeLockToggle.css";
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
}

export function WakeLockToggle({ compact = false }: WakeLockToggleProps) {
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
            class={`WakeLockToggle wake-lock-toggle p-0${compact ? " compact" : ""}`}
            aria-pressed={WAKE_LOCK_ACTIVE.value}
            disabled={WAKE_LOCK_PENDING.value}
            onClick={toggleWakeLock}
        >
            <Icon name="screenAwake" size={compact ? 18 : 20} />
        </Button>
    );
}
