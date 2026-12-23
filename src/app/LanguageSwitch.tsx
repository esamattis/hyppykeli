import "./LanguageSwitch.css";
import { t } from "#app/i18n/index.ts";
import { LANGUAGE, setLanguage, type Language } from "#app/i18n/language.ts";
import { Button } from "#app/shared/Button.tsx";
import { cx } from "#app/shared/cx.ts";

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
            class={cx("LanguageSwitch language-buttons", compact && "compact")}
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
