import { useMapState } from "#app/map/mapState.ts";
import { changeFullscreen } from "#app/shared/fullscreen.ts";
import {
    IS_MOBILE,
    isViewShown,
    showMobileView,
} from "#app/state/mobileView.ts";
import { useEffect, useLayoutEffect } from "preact/hooks";

/**
 * Full-window state. Escape first leaves direction mode, then the full window.
 *
 * On mobile the map always fills its view, and `expanded` means the full screen.
 */
export function useFullWindow(
    placingDirection: boolean,
    leaveDirectionMode: () => void,
) {
    const [expanded, setExpanded] = useMapState(
        "map_full_window",
        false,
        (value) => typeof value === "boolean",
    );

    const mobile = IS_MOBILE.value;
    const fullWindow = mobile || expanded;
    const shown = isViewShown("jump-run");
    const locksScrolling = fullWindow && shown;

    const changeExpanded = (next: boolean) => {
        setExpanded(next);
        if (!mobile) {
            return;
        }

        // A shared link opens the full screen without choosing the view.
        showMobileView("jump-run");

        // iPhones have no full screen for pages, but the map still covers the
        // bottom bar there.
        if (document.fullscreenEnabled) {
            changeFullscreen(next).catch((error: unknown) => {
                console.warn("Changing the full screen mode failed", error);
            });
        }
    };

    useEffect(() => {
        if (!mobile || !expanded) {
            return;
        }

        // The system's back gesture leaves the full screen without our button.
        const followExit = () => {
            if (!document.fullscreenElement) {
                changeExpanded(false);
            }
        };

        document.addEventListener("fullscreenchange", followExit);
        return () =>
            document.removeEventListener("fullscreenchange", followExit);
    }, [mobile, expanded]);

    useLayoutEffect(() => {
        if (!locksScrolling) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [locksScrolling]);

    useLayoutEffect(() => {
        if (!expanded && !placingDirection) {
            return;
        }

        const exit = (event: KeyboardEvent) => {
            if (
                event.key === "Escape" &&
                !document.querySelector("dialog:modal")
            ) {
                if (placingDirection) {
                    leaveDirectionMode();
                } else {
                    changeExpanded(false);
                }
            }
        };

        document.addEventListener("keydown", exit);
        return () => {
            document.removeEventListener("keydown", exit);
        };
    }, [mobile, expanded, placingDirection]);

    return {
        mobile,
        fullWindow,
        expanded,
        shown,
        toggleExpanded: () => changeExpanded(!expanded),
    };
}
