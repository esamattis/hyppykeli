import { cn } from "#app/shared/cn.ts";
import { PANEL } from "#app/shared/panel.ts";
import {
    IS_MOBILE,
    MOBILE_MAP_EXPANDED,
    isViewShown,
} from "#app/state/mobileView.ts";

/** A card on desktop. On mobile the map fills the window above the bottom bar. */
export function mapSectionClass() {
    if (!IS_MOBILE.value) {
        return cn("relative [grid-area:dropzone-map]", PANEL);
    }

    return cn(
        "fixed inset-x-0 top-0 flex flex-col bg-surface",
        MOBILE_MAP_EXPANDED.value
            ? "bottom-0 z-2000"
            : "bottom-(--bottom-bar-height) z-100",
        // Keeps its size, unlike display: none, so that Leaflet can fit the
        // jump run before the view is opened.
        !isViewShown("jump-run") && "invisible",
    );
}
