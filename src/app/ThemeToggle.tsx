import { Button } from "#app/shared/Button.tsx";
import { THEME_PREFERENCE, setThemePreference } from "#app/state/theme.ts";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";

const modes = ["system", "light", "dark"] as const;

const icons = {
    system: "monitor",
    light: "sun",
    dark: "moon",
} as const;

export function ThemeToggle() {
    const mode = THEME_PREFERENCE.value;
    const next = modes[(modes.indexOf(mode) + 1) % modes.length] ?? "system";
    const label = t("theme.toggle", t(`theme.${mode}`), t(`theme.${next}`));
    return (
        <Button
            class="ThemeToggle theme-toggle inline-flex size-11 flex-none items-center justify-center border-transparent bg-transparent p-2 text-text hover:bg-surface-hover"
            type="button"
            aria-label={label}
            data-tooltip={label}
            onClick={() => setThemePreference(next)}
        >
            <Icon name={icons[mode]} size={20} />
        </Button>
    );
}
