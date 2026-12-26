import { useEffect, useLayoutEffect } from "preact/hooks";
import type { RefObject } from "preact";

const VIEWPORT_MARGIN = 8;
const TRIGGER_GAP = 4;

/** Below the trigger, or above when that side has more of the needed room. */
function menuTop(triggerRect: DOMRect, height: number) {
    const spaceBelow =
        window.innerHeight - triggerRect.bottom - VIEWPORT_MARGIN;

    const spaceAbove = triggerRect.top - VIEWPORT_MARGIN;
    const opensDown = height <= spaceBelow || spaceBelow >= spaceAbove;

    const top = opensDown
        ? triggerRect.bottom + TRIGGER_GAP
        : triggerRect.top - TRIGGER_GAP - height;

    const bottomOverflow =
        top + height - (window.innerHeight - VIEWPORT_MARGIN);

    const raised =
        bottomOverflow > 0
            ? Math.max(VIEWPORT_MARGIN, top - bottomOverflow)
            : top;

    return Math.max(VIEWPORT_MARGIN, raised);
}

function placeMenu(menu: HTMLElement, trigger: HTMLElement) {
    const triggerRect = trigger.getBoundingClientRect();
    const { height } = menu.getBoundingClientRect();

    menu.style.margin = "0";
    menu.style.right = "auto";
    menu.style.bottom = "auto";
    menu.style.top = `${menuTop(triggerRect, height)}px`;
    menu.style.left = `${triggerRect.left}px`;

    // The width is only known after the menu is at its new position.
    const placed = menu.getBoundingClientRect();
    const overflow = placed.right - (window.innerWidth - VIEWPORT_MARGIN);
    if (overflow > 0) {
        menu.style.left = `${Math.max(VIEWPORT_MARGIN, placed.left - overflow)}px`;
    }
}

/**
 * Keep an open menu next to its trigger while the page scrolls or resizes.
 * Returns a function that positions the menu right away.
 */
export function useMenuPosition(
    rootRef: RefObject<HTMLElement | null>,
    menuRef: RefObject<HTMLElement | null>,
    open: boolean,
) {
    function position() {
        const menu = menuRef.current;

        const trigger = rootRef.current?.querySelector(
            "button.dropdown-trigger",
        );
        if (!menu || !(trigger instanceof HTMLElement)) {
            return;
        }

        if (!menu.matches(":popover-open")) {
            return;
        }

        placeMenu(menu, trigger);
    }

    useLayoutEffect(() => {
        if (open) {
            position();
        }
    }, [open]);

    useEffect(() => {
        if (!open) {
            return;
        }

        const reposition = () => position();
        window.addEventListener("scroll", reposition, true);
        window.addEventListener("resize", reposition);
        return () => {
            window.removeEventListener("scroll", reposition, true);
            window.removeEventListener("resize", reposition);
        };
    }, [open]);

    return position;
}
