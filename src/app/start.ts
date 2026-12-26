import { startWakeLock } from "#app/app/wakeLock.ts";
import { startTheme } from "#app/state/theme.ts";
import { t } from "#app/i18n/index.ts";
import { updateWeatherData, weatherSettingsKey } from "#app/weather/refresh.ts";
import { HOVERED_OBSERVATION, NAME, addError } from "#app/weather/state.ts";
import { MENU_OPEN } from "#app/app/menuState.ts";
import { startRememberingDropzone } from "#app/state/previousDropzone.ts";
import { QUERY_PARAMS, navigateQs } from "#app/state/query.ts";
import { saveCurrentDz } from "#app/state/savedDropzones.ts";
import { startLanguage } from "#app/i18n/language.ts";
import { computed, effect } from "@preact/signals";
import {
    IS_MOBILE,
    showMobileView,
    startMobileView,
} from "#app/state/mobileView.ts";
import { startTooltips } from "#app/shared/tooltipEvents.ts";
import { ANIMATIONS_RUNNING, holdAnimations } from "#app/state/animations.ts";
import type { MobileView } from "#app/state/mobileView.ts";

let started = false;

/** Mirror the shared animation gate to CSS and pause it in hidden tabs. */
function startAnimationPlayback() {
    effect(() => {
        document.documentElement.style.setProperty(
            "--animation-play-state",
            ANIMATIONS_RUNNING.value ? "running" : "paused",
        );
    });

    let releaseHidden: (() => void) | undefined;

    const updateAnimationVisibility = () => {
        if (document.hidden) {
            releaseHidden ??= holdAnimations();
        } else {
            releaseHidden?.();
            releaseHidden = undefined;
        }
    };

    document.addEventListener("visibilitychange", updateAnimationVisibility);
    updateAnimationVisibility();
}

function reportApiCacheErrors() {
    document.addEventListener("apicacheerror", (event) => {
        if (!(event instanceof CustomEvent)) {
            return;
        }

        const { provider, error, cached } = event.detail;

        addError(
            t(cached ? "error.cachedFetch" : "error.apiFetch", provider, error),
        );
    });
}

/** Forget the hovered chart point after a while or on a click elsewhere. */
function startChartHoverReset() {
    let timer: ReturnType<typeof setTimeout>;

    HOVERED_OBSERVATION.subscribe(() => {
        clearTimeout(timer);

        timer = setTimeout(() => {
            HOVERED_OBSERVATION.value = undefined;
        }, 5_000);
    });

    document.addEventListener("click", (e) => {
        if (e.target instanceof Element && !e.target.closest(".chart")) {
            HOVERED_OBSERVATION.value = undefined;
        }
    });
}

/** Update when the visitor returns to the page, and poll while it is open. */
function startWeatherUpdates() {
    document.addEventListener("visibilitychange", () => {
        if (document.visibilityState === "visible") {
            updateWeatherData();
        }
    });

    window.addEventListener("pageshow", (event) => {
        if (event.persisted) {
            updateWeatherData();
        }
    });

    window.addEventListener("focus", () => {
        updateWeatherData();
    });

    async function pollWeather() {
        try {
            await updateWeatherData();
        } finally {
            setTimeout(pollWeather, 5_000);
        }
    }

    setTimeout(pollWeather, 5_000);
}

/** Save the dropzone when the URL asks for it with the save parameter. */
function startRequestedSave() {
    effect(() => {
        if (!QUERY_PARAMS.value.save) {
            return;
        }

        const name =
            NAME.value ??
            QUERY_PARAMS.value.name ??
            QUERY_PARAMS.value.icaocode;

        if (!name) {
            return;
        }

        try {
            saveCurrentDz(name);
        } catch (error) {
            addError(t("error.saveDropzone", String(error)));
        }

        navigateQs({ save: undefined }, { replace: true });
    });
}

function findFragmentTarget(fragment: string) {
    try {
        return document.querySelector(fragment);
    } catch {
        // The fragment of a URL does not have to be a valid selector.
        return null;
    }
}

/** The mobile views of the cards that can be linked to. */
const FRAGMENT_VIEWS: Record<string, MobileView | undefined> = {
    "#winds": "winds",
    "#high-winds-today": "winds",
    "#observations-graph": "charts",
    "#forecasts-graph": "charts",
    "#clouds": "clouds",
    "#dropzone-map": "jump-run",
};

function scrollToFragment() {
    const fragment = location.hash;
    if (!fragment) {
        return;
    }

    const view = FRAGMENT_VIEWS[fragment];
    if (IS_MOBILE.value && view) {
        showMobileView(view);
    }

    // Wait for the view to render.
    requestAnimationFrame(() => {
        findFragmentTarget(fragment)?.scrollIntoView();
    });
}

/** Refresh weather when its query settings change; map edits only update the URL. */
function startWeatherRefresh() {
    let initial = true;

    computed(weatherSettingsKey).subscribe(() => {
        updateWeatherData().then(() => {
            if (!initial) {
                return;
            }

            initial = false;

            // Scroll to url fragment after the initial data is loaded
            // since anchor positions change after the data load
            scrollToFragment();
        });
    });
}

function startDocumentTitle() {
    effect(() => {
        document.title =
            NAME.value === "Hyppykeli"
                ? "Hyppykeli"
                : NAME.value + " – Hyppykeli";
    });
}

function startMenuDismissal() {
    document.addEventListener("click", (e) => {
        if (!MENU_OPEN.value) {
            return;
        }

        if (
            e.target instanceof Element &&
            e.target.closest(".side-menu,.menu-burger")
        ) {
            return;
        }

        MENU_OPEN.value = false;
    });
}

function startHistoryNavigation() {
    window.addEventListener("popstate", () => {
        QUERY_PARAMS.value = Object.fromEntries(
            new URLSearchParams(location.search),
        );
    });
}

/** Start the listeners and polling of the weather page. */
export function startApp() {
    if (started) {
        return;
    }

    started = true;

    // The order is the order the listeners and effects are registered in.
    startLanguage();
    startWakeLock();
    startMobileView();
    startTheme();
    startAnimationPlayback();
    reportApiCacheErrors();
    startTooltips();
    startChartHoverReset();
    startWeatherUpdates();
    startRequestedSave();
    startRememberingDropzone();
    startWeatherRefresh();
    startDocumentTitle();
    startMenuDismissal();
    startHistoryNavigation();
}
