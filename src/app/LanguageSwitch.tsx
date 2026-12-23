import { t } from "#app/i18n/index.ts";
import { LANGUAGE, setLanguage, type Language } from "#app/i18n/language.ts";
import { Button } from "#app/shared/Button.tsx";
import { cn } from "#app/shared/cn.ts";

function LanguageButton({
    language,
    label,
    compact,
    onSelect,
}: {
    language: Language;
    label: string;
    compact: boolean;
    onSelect?: () => void;
}) {
    return (
        <Button
            class={cn(
                "flex-1 aria-pressed:border-primary aria-pressed:bg-primary aria-pressed:text-surface",
                compact && "h-11 min-w-11 p-2",
            )}
            aria-label={label}
            aria-pressed={LANGUAGE.value === language}
            data-tooltip={compact ? label : undefined}
            onClick={() => {
                setLanguage(language);
                onSelect?.();
            }}
        >
            {compact ? language.toUpperCase() : label}
        </Button>
    );
}

/** Language buttons. The compact variant shows language codes, not names. */
export function LanguageSwitch({
    compact = false,
    onSelect,
}: {
    compact?: boolean;
    onSelect?: () => void;
}) {
    return (
        <div
            class={cn(
                "LanguageSwitch language-buttons flex gap-2",
                compact && "compact gap-1",
            )}
            role="group"
            aria-label={t("language.label")}
        >
            <LanguageButton
                language="en"
                label={t("language.english")}
                compact={compact}
                onSelect={onSelect}
            />
            <LanguageButton
                language="fi"
                label={t("language.finnish")}
                compact={compact}
                onSelect={onSelect}
            />
        </div>
    );
}
