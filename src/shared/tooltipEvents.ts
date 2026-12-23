import { createTooltipController } from "#app/shared/tooltipController.ts";

function getTarget(target: EventTarget | null) {
    if (!(target instanceof Element)) {
        return null;
    }

    const element = target.closest("[data-tooltip]");
    return element instanceof HTMLElement && element.dataset.tooltip
        ? element
        : null;
}

/** Whether a pointer event only moved between the parts of one target. */
function movedWithin(target: HTMLElement, related: EventTarget | null) {
    return related instanceof Node && target.contains(related);
}

/** Start delegated tooltip listeners explicitly from app startup. */
export function startTooltips() {
    const tooltip = createTooltipController();

    document.addEventListener(
        "touchstart",
        (event) => tooltip.toggleByTouch(getTarget(event.target)),
        { passive: true },
    );

    document.addEventListener(
        "pointerover",
        (event) => {
            const target = getTarget(event.target);
            if (
                !target ||
                event.pointerType === "touch" ||
                movedWithin(target, event.relatedTarget)
            ) {
                return;
            }

            tooltip.showOnHover(target);
        },
        { passive: true },
    );

    document.addEventListener(
        "pointerout",
        (event) => {
            const target = getTarget(event.target);
            if (!target || movedWithin(target, event.relatedTarget)) {
                return;
            }

            if (target !== document.activeElement) {
                tooltip.hide(target);
            }
        },
        { passive: true },
    );

    document.addEventListener("focusin", (event) => {
        const target = getTarget(event.target);
        if (target) {
            tooltip.show(target);
        }
    });

    document.addEventListener("focusout", (event) =>
        tooltip.hide(getTarget(event.target)),
    );

    document.addEventListener("click", () => tooltip.hide());

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") {
            tooltip.hide(null, true);
        }
    });

    window.addEventListener("scroll", () => tooltip.handleScroll(), {
        capture: true,
        passive: true,
    });

    window.addEventListener("resize", () => tooltip.hide(null, true), {
        passive: true,
    });
}
