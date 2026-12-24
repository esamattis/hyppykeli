import { computed, effect } from "@preact/signals";
import { QUERY_PARAMS } from "#app/state/query.ts";

/** The landing page redirects to the dropzone with this name. */
const STORAGE_KEY = "previous_dz";

export function readPreviousDropzone() {
    return localStorage.getItem(STORAGE_KEY);
}

export function rememberPreviousDropzone(name: string) {
    localStorage.setItem(STORAGE_KEY, name);
}

export function forgetPreviousDropzone() {
    localStorage.removeItem(STORAGE_KEY);
}

/**
 * Remember the dropzone when it is opened, not on every weather refresh: a page
 * left open in another tab would restore what the home link has cleared.
 */
export function startRememberingDropzone() {
    const openedName = computed(() => {
        const { fmisid, name, icaocode } = QUERY_PARAMS.value;
        return fmisid ? name?.trim() || icaocode?.trim() : undefined;
    });

    const remember = () => {
        const name = openedName.value;
        if (name) {
            rememberPreviousDropzone(name);
        }
    };

    effect(remember);

    window.addEventListener("pageshow", (event) => {
        // Going back from the landing page can restore this page as it was.
        if (event.persisted) {
            remember();
        }
    });
}
