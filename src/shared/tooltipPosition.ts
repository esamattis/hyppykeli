const EDGE_MARGIN = 8;
const TARGET_GAP = 8;

/** Center the tooltip above its target, or below when there is no room. */
export function positionTooltip(
    tooltip: HTMLElement,
    arrow: HTMLElement,
    target: HTMLElement,
) {
    const rect = target.getBoundingClientRect();
    const tooltipRect = tooltip.getBoundingClientRect();
    const targetCenter = rect.left + rect.width / 2;
    const centeredLeft = rect.left + (rect.width - tooltipRect.width) / 2;
    const maxLeft = window.innerWidth - tooltipRect.width - EDGE_MARGIN;
    const left = Math.max(EDGE_MARGIN, Math.min(centeredLeft, maxLeft));

    const above = rect.top - EDGE_MARGIN;
    const below = window.innerHeight - rect.bottom - EDGE_MARGIN;

    const placeBelow =
        above < tooltipRect.height + TARGET_GAP && below >= above;

    const top = placeBelow
        ? rect.bottom + TARGET_GAP
        : Math.max(EDGE_MARGIN, rect.top - tooltipRect.height - TARGET_GAP);

    tooltip.toggleAttribute("data-below", placeBelow);
    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
    arrow.style.left = `${targetCenter - left}px`;
}
