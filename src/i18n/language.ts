import { effect, signal } from "@preact/signals";
import { z } from "zod/mini";

export const supportedLanguages = ["en", "fi"] as const;

const languageSchema = z.enum(supportedLanguages);

export type Language = z.infer<typeof languageSchema>;

/**
 * Starts in the language the landing page is prerendered in, so hydration
 * matches the markup. startLanguage() then applies the visitor's choice.
 */
export const LANGUAGE = signal<Language>("en");

function preferredLanguage(): Language {
    const saved = languageSchema.safeParse(localStorage.getItem("language"));
    if (saved.success) {
        return saved.data;
    }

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
