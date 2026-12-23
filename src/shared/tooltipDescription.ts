// The shown target is described by the tooltip in addition to whatever already
// describes it.
function describedByIds(target: HTMLElement) {
    return (target.getAttribute("aria-describedby") ?? "")
        .split(/\s+/)
        .filter(Boolean);
}

export function addTooltipDescription(target: HTMLElement) {
    const ids = new Set(describedByIds(target));
    ids.add("tooltip");
    target.setAttribute("aria-describedby", [...ids].join(" "));
}

export function removeTooltipDescription(target: HTMLElement) {
    const ids = describedByIds(target).filter((id) => id !== "tooltip");
    if (ids.length) {
        target.setAttribute("aria-describedby", ids.join(" "));
    } else {
        target.removeAttribute("aria-describedby");
    }
}
