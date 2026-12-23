import { useMapState } from "#app/map/mapState.ts";
import { useLayoutEffect } from "preact/hooks";

/** Full-window state. Escape first leaves direction mode, then the full window. */
export function useFullWindow(
    placingDirection: boolean,
    leaveDirectionMode: () => void,
) {
    const [fullWindow, setFullWindow] = useMapState(
        "map_full_window",
        false,
        (value) => typeof value === "boolean",
    );

    useLayoutEffect(() => {
        if (!fullWindow) {
            return;
        }

        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = previousOverflow;
        };
    }, [fullWindow]);

    useLayoutEffect(() => {
        if (!fullWindow && !placingDirection) {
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
                    setFullWindow(false);
                }
            }
        };

        document.addEventListener("keydown", exit);
        return () => {
            document.removeEventListener("keydown", exit);
        };
    }, [fullWindow, placingDirection]);

    return [fullWindow, setFullWindow] as const;
}
