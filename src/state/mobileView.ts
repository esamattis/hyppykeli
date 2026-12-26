import { QUERY_PARAMS, navigateQs } from "#app/state/query.ts";
import { computed, signal } from "@preact/signals";
import { z } from "zod/mini";

/** The `desktop` breakpoint in base.css. */
const DESKTOP_QUERY = "(min-width: 900px)";

/** Small screens show one view at a time, chosen in the bottom bar. */
export const IS_MOBILE = signal(!matchMedia(DESKTOP_QUERY).matches);

// Without a known view in the URL the page opens with the winds.
const mobileViewSchema = z.catch(
    z.enum(["winds", "charts", "clouds", "jump-run"]),
    "winds",
);

export type MobileView = z.infer<typeof mobileViewSchema>;

/** The map covers the whole screen on mobile, including the bottom bar. */
export const MOBILE_MAP_EXPANDED = computed(
    () => IS_MOBILE.value && QUERY_PARAMS.value.map_full_window === "true",
);

export const MOBILE_VIEW = computed<MobileView>(() =>
    MOBILE_MAP_EXPANDED.value
        ? "jump-run"
        : mobileViewSchema.parse(QUERY_PARAMS.value.view),
);

/** Whether content of the view is on the page. Desktop shows every view. */
export function isViewShown(view: MobileView) {
    return !IS_MOBILE.value || MOBILE_VIEW.value === view;
}

/** Hides a card outside its view, but keeps its state. */
export function viewClass(view: MobileView) {
    return isViewShown(view) ? undefined : "hidden";
}

export function showMobileView(view: MobileView) {
    navigateQs({ view }, { replace: true });
    window.scrollTo(0, 0);
}

/** Follow changes of the window size, such as turning the phone. */
export function startMobileView() {
    matchMedia(DESKTOP_QUERY).addEventListener("change", (event) => {
        IS_MOBILE.value = !event.matches;
    });
}
