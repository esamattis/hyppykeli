import {
    addTooltipDescription,
    removeTooltipDescription,
} from "#app/shared/tooltipDescription.ts";
import { positionTooltip } from "#app/shared/tooltipPosition.ts";

const HOVER_DELAY_MS = 300;

/** Whether the popover is now open. False when it cannot be opened yet. */
function openPopover(popover: HTMLElement) {
    if (popover.matches(":popover-open")) {
        return true;
    }

    try {
        popover.showPopover();
    } catch (error) {
        if (
            !(error instanceof DOMException) ||
            error.name !== "InvalidStateError"
        ) {
            throw error;
        }

        return false;
    }

    return true;
}

function closeTooltip() {
    const tooltip = document.getElementById("tooltip");
    if (!tooltip) {
        return;
    }

    if (tooltip.matches(":popover-open")) {
        tooltip.hidePopover();
    }

    tooltip.hidden = true;
}

/** Which element the shared tooltip popover belongs to, and when it shows. */
export function createTooltipController() {
    let hoverTimer: number | undefined;
    let pendingTarget: HTMLElement | null = null;
    let activeTarget: HTMLElement | null = null;
    let touchTarget: HTMLElement | null = null;

    function cancelHover() {
        window.clearTimeout(hoverTimer);
        hoverTimer = undefined;
        pendingTarget = null;
    }

    /**
     * Hide the tooltip of the target, or of any target when none is given.
     * A tooltip opened by touch stays until it is forced away.
     */
    function hide(target?: HTMLElement | null, force: boolean = false) {
        if (force || !target || target === pendingTarget) {
            cancelHover();
        }

        const otherTarget = target && target !== activeTarget;
        if (!force && (touchTarget || otherTarget)) {
            return;
        }

        if (activeTarget) {
            removeTooltipDescription(activeTarget);
        }

        activeTarget = null;
        if (force) {
            touchTarget = null;
        }

        closeTooltip();
    }

    function show(target: HTMLElement, retry: boolean = true) {
        if (touchTarget && target !== touchTarget) {
            return;
        }

        cancelHover();
        const tooltip = document.getElementById("tooltip");
        const text = tooltip?.querySelector("[data-tooltip-text]");
        const arrow = tooltip?.querySelector(".tooltip-arrow");
        if (!tooltip || !text || !(arrow instanceof HTMLElement)) {
            return;
        }

        if (activeTarget !== target) {
            hide(null, true);
        }

        activeTarget = target;
        text.textContent = target.dataset.tooltip ?? "";
        addTooltipDescription(target);
        tooltip.hidden = false;

        // Closing a menu focuses its trigger during that popover toggle.
        // Showing the tooltip has to wait until the toggle finishes.
        if (!openPopover(tooltip)) {
            if (retry) {
                requestAnimationFrame(() => {
                    if (activeTarget === target) {
                        show(target, false);
                    }
                });
            }

            return;
        }

        positionTooltip(tooltip, arrow, target);
    }

    function showOnHover(target: HTMLElement) {
        const alreadyHandled =
            touchTarget || target === activeTarget || target === pendingTarget;
        if (alreadyHandled) {
            return;
        }

        cancelHover();
        pendingTarget = target;

        hoverTimer = window.setTimeout(() => {
            cancelHover();
            if (target.isConnected) {
                show(target);
            }
        }, HOVER_DELAY_MS);
    }

    /** A touch shows the tooltip until the next touch. */
    function toggleByTouch(target: HTMLElement | null) {
        if (touchTarget) {
            hide(null, true);
            return;
        }

        if (!target) {
            return;
        }

        show(target);
        touchTarget = target;
    }

    /** Follow a focused target while scrolling; other tooltips are dismissed. */
    function handleScroll() {
        const followsFocus =
            activeTarget === document.activeElement && !touchTarget;

        if (followsFocus && activeTarget) {
            show(activeTarget);
        } else {
            hide();
        }
    }

    return { show, hide, showOnHover, toggleByTouch, handleScroll };
}
