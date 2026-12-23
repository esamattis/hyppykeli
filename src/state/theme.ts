import { signal } from "@preact/signals";
import { z } from "zod/mini";

// Anything else that is stored or set on the page means following the system.
const themePreferenceSchema = z.catch(
    z.enum(["system", "light", "dark"]),
    "system",
);

type ThemePreference = z.infer<typeof themePreferenceSchema>;

// Defaults match the prerendered landing page. startTheme() then picks up the
// saved preference that headInit.ts has already put on the root element.
export const THEME_PREFERENCE = signal<ThemePreference>("system");
export const RESOLVED_THEME = signal<"light" | "dark">("light");

function systemTheme() {
    return matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

function applyTheme() {
    const preference = THEME_PREFERENCE.value;
    const theme = preference === "system" ? systemTheme() : preference;

    document.documentElement.dataset.themePreference = preference;
    document.documentElement.dataset.theme = theme;
    RESOLVED_THEME.value = theme;
}

export function setThemePreference(preference: ThemePreference) {
    THEME_PREFERENCE.value = preference;
    applyTheme();
    try {
        localStorage.setItem("theme", preference);
    } catch {
        // Keep the selected appearance for this page when storage is blocked.
    }
}

let started = false;

export function startTheme() {
    if (started) {
        return;
    }

    started = true;

    THEME_PREFERENCE.value = themePreferenceSchema.parse(
        document.documentElement.dataset.themePreference,
    );

    applyTheme();

    matchMedia("(prefers-color-scheme: dark)").addEventListener(
        "change",
        applyTheme,
    );

    window.addEventListener("storage", (event) => {
        if (event.key !== "theme" && event.key !== null) {
            return;
        }

        THEME_PREFERENCE.value = themePreferenceSchema.parse(event.newValue);
        applyTheme();
    });
}
