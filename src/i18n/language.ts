import { effect, signal } from "@preact/signals";

export const supportedLanguages = ["en", "fi"] as const;
export type Language = (typeof supportedLanguages)[number];

/**
 * Starts in the language the landing page is prerendered in, so hydration
 * matches the markup. startLanguage() then applies the visitor's choice.
 */
export const LANGUAGE = signal<Language>("en");

function preferredLanguage(): Language {
    const saved = localStorage.getItem("language");
    if (saved === "en" || saved === "fi") return saved;
    return navigator.language.toLowerCase().startsWith("fi") ? "fi" : "en";
}

/** Apply the saved or browser language and keep <html lang> in sync. */
export function startLanguage() {
    LANGUAGE.value = preferredLanguage();
    effect(() => {
        document.documentElement.lang = LANGUAGE.value;
    });
}

export function setLanguage(language: Language) {
    LANGUAGE.value = language;
    localStorage.setItem("language", language);
}

export function getIntlLocale() {
    return LANGUAGE.value === "fi" ? "fi-FI" : "en-US";
}
