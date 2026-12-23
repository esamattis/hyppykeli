// Runs inline in <head> on both pages, before the first paint: applies the
// saved appearance to avoid a light-mode flash and the visitor's language to
// pick the prerendered introduction. Keep it free of imports. The signals in
// state/theme.ts and i18n/language.ts take over once the page scripts load.
(() => {
    const root = document.documentElement;
    let theme: string | null = null;
    let language: string | null = null;
    try {
        theme = localStorage.getItem("theme");
        language = localStorage.getItem("language");
    } catch {
        // Browser defaults still work when browser storage is unavailable.
    }

    const preference = theme === "light" || theme === "dark" ? theme : "system";
    const dark = matchMedia("(prefers-color-scheme: dark)").matches;
    const systemTheme = dark ? "dark" : "light";
    root.dataset.themePreference = preference;
    root.dataset.theme = preference === "system" ? systemTheme : preference;

    const browserLanguage = navigator.language.toLowerCase().startsWith("fi")
        ? "fi"
        : "en";

    root.lang =
        language === "en" || language === "fi" ? language : browserLanguage;
})();
