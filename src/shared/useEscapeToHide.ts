import { useEffect, useRef } from "preact/hooks";
import type { RefObject } from "preact";

/**
 * Let Escape close an open popover before anything else handles the key.
 * Call listen() when the popover opens and stop() when it closes.
 */
export function useEscapeToHide(popoverRef: RefObject<HTMLElement | null>) {
    const listenerRef = useRef<((event: KeyboardEvent) => void) | null>(null);

    function stop() {
        if (!listenerRef.current) {
            return;
        }

        document.removeEventListener("keydown", listenerRef.current, true);
        listenerRef.current = null;
    }

    function listen() {
        const listener = (event: KeyboardEvent) => {
            if (event.key !== "Escape") {
                return;
            }

            if (!popoverRef.current?.matches(":popover-open")) {
                return;
            }

            // A modal dialog is the top layer and owns this Escape.
            if (document.querySelector("dialog:modal")) {
                return;
            }

            event.stopPropagation();
            popoverRef.current?.hidePopover();
        };

        listenerRef.current = listener;
        document.addEventListener("keydown", listener, true);
    }

    useEffect(() => stop, []);

    return { listen, stop };
}
