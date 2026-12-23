function enabledItems(menu: HTMLElement) {
    return [...menu.querySelectorAll("button:not(:disabled)")].filter(
        (element) => element instanceof HTMLButtonElement,
    );
}

/** The item an arrow, Home or End key moves to. */
function itemForKey(key: string, items: HTMLButtonElement[]) {
    const index = items.findIndex((item) => item === document.activeElement);

    switch (key) {
        case "ArrowDown":
            return items[(index + 1) % items.length];
        case "ArrowUp":
            return items[(index <= 0 ? items.length : index) - 1];
        case "Home":
            return items[0];
        default:
            return items[items.length - 1];
    }
}

/** Arrow keys open the menu and, like Home and End, move between its items. */
export function handleMenuKey(menu: HTMLElement, event: KeyboardEvent) {
    const menuOpen = menu.matches(":popover-open");
    const arrow = event.key === "ArrowDown" || event.key === "ArrowUp";
    const jump = event.key === "Home" || event.key === "End";
    if (!arrow && !(menuOpen && jump)) {
        return;
    }

    const items = enabledItems(menu);
    if (arrow && !menuOpen) {
        menu.showPopover();
    }

    event.preventDefault();
    itemForKey(event.key, items)?.focus({ preventScroll: true });
}
