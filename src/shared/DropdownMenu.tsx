import "./DropdownMenu.css";
import { Button } from "#app/shared/Button.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { Icon } from "#app/shared/icons.tsx";
import {
    useEffect,
    useId,
    useLayoutEffect,
    useRef,
    useState,
} from "preact/hooks";
import type { ComponentChildren, RefObject } from "preact";
import type { IconProps } from "#app/shared/icons.tsx";

interface DropdownMenuItem {
    label: string;
    icon: IconProps["name"];
    size?: IconProps["size"];
    disabled?: boolean;
    /** Set for a checkable action. Omit for a normal action. */
    pressed?: boolean;
    /** Close the menu after selection. Defaults to true. */
    closeOnSelect?: boolean;
    onSelect: () => void;
}

interface DropdownMenuProps {
    id?: string;
    label: string;
    icon?: IconProps["name"];
    size?: IconProps["size"];
    disabled?: boolean;
    /** Pressed style for the trigger, separate from whether the menu is open. */
    pressed?: boolean;
    items?: DropdownMenuItem[];
    menuClass?: string;
    /** Replaces the icon trigger. The accessible name stays `label`. */
    trigger?: ComponentChildren;
    children?: ComponentChildren;
}

/**
 * Toolbar button that opens a menu downward. Items stay mounted so their
 * pressed and disabled state can be read while the menu is closed.
 */
export function DropdownMenu({
    id,
    label,
    icon = "menu",
    size = 18,
    disabled = false,
    pressed,
    items = [],
    menuClass,
    trigger,
    children,
}: DropdownMenuProps) {
    const generatedId = `dropdown-${useId().replaceAll(":", "")}`;
    const menuId = id ?? generatedId;
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const menuRef = useRef<HTMLDivElement>(null);
    const escapeListener: RefObject<((event: KeyboardEvent) => void) | null> =
        useRef(null);

    const position = () => {
        const menu = menuRef.current;
        const trigger = rootRef.current?.querySelector(
            "button.dropdown-trigger",
        );
        if (!menu || !(trigger instanceof HTMLElement)) return;
        if (!menu.matches(":popover-open")) return;
        const margin = 8;
        const triggerRect = trigger.getBoundingClientRect();
        const menuRect = menu.getBoundingClientRect();
        const spaceBelow = window.innerHeight - triggerRect.bottom - margin;
        const spaceAbove = triggerRect.top - margin;
        let top =
            menuRect.height <= spaceBelow || spaceBelow >= spaceAbove
                ? triggerRect.bottom + 4
                : triggerRect.top - 4 - menuRect.height;
        const bottomOverflow =
            top + menuRect.height - (window.innerHeight - margin);
        if (bottomOverflow > 0) top = Math.max(margin, top - bottomOverflow);
        menu.style.margin = "0";
        menu.style.right = "auto";
        menu.style.bottom = "auto";
        menu.style.top = `${Math.max(margin, top)}px`;
        menu.style.left = `${triggerRect.left}px`;
        const placed = menu.getBoundingClientRect();
        const overflow = placed.right - (window.innerWidth - margin);
        if (overflow > 0)
            menu.style.left = `${Math.max(margin, placed.left - overflow)}px`;
    };

    const enabledItems = () =>
        [
            ...(menuRef.current?.querySelectorAll("button:not(:disabled)") ??
                []),
        ].filter((element) => element instanceof HTMLButtonElement);

    useLayoutEffect(() => {
        if (open) position();
    }, [open]);

    useEffect(() => {
        if (!open) return;
        const reposition = () => position();
        window.addEventListener("scroll", reposition, true);
        window.addEventListener("resize", reposition);
        return () => {
            window.removeEventListener("scroll", reposition, true);
            window.removeEventListener("resize", reposition);
        };
    }, [open]);

    useEffect(
        () => () => {
            if (!escapeListener.current) return;
            document.removeEventListener(
                "keydown",
                escapeListener.current,
                true,
            );
            escapeListener.current = null;
        },
        [],
    );

    const onBeforeToggle = (event: Event) => {
        if (!(event instanceof ToggleEvent) || event.newState !== "open")
            return;
        // The menu is measurable after opening. Position it before the first
        // paint rather than waiting for the asynchronously dispatched toggle.
        requestAnimationFrame(position);
    };

    const onToggle = (event: Event) => {
        if (!(event instanceof ToggleEvent)) return;
        const next = event.newState === "open";
        setOpen(next);
        if (escapeListener.current) {
            document.removeEventListener(
                "keydown",
                escapeListener.current,
                true,
            );
            escapeListener.current = null;
        }
        if (!next) return;
        position();
        const stopEscape = (keyEvent: KeyboardEvent) => {
            if (keyEvent.key !== "Escape") return;
            if (!menuRef.current?.matches(":popover-open")) return;
            // A modal dialog is the top layer and owns this Escape.
            if (document.querySelector("dialog:modal")) return;
            keyEvent.stopPropagation();
            menuRef.current?.hidePopover();
        };
        escapeListener.current = stopEscape;
        document.addEventListener("keydown", stopEscape, true);
    };

    const onKeyDown = (event: KeyboardEvent) => {
        const menu = menuRef.current;
        if (!menu) return;
        const menuOpen = menu.matches(":popover-open");
        if (event.key !== "ArrowDown" && event.key !== "ArrowUp") {
            if (!menuOpen || (event.key !== "Home" && event.key !== "End"))
                return;
        }
        const choices = enabledItems();
        if ((event.key === "ArrowDown" || event.key === "ArrowUp") && !menuOpen)
            menu.showPopover();
        if (choices.length === 0) {
            event.preventDefault();
            return;
        }
        const index = choices.indexOf(
            document.activeElement as HTMLButtonElement,
        );
        event.preventDefault();
        const next =
            event.key === "ArrowDown"
                ? choices[(index + 1) % choices.length]
                : event.key === "ArrowUp"
                  ? choices[(index <= 0 ? choices.length : index) - 1]
                  : event.key === "Home"
                    ? choices[0]
                    : choices[choices.length - 1];
        next?.focus({ preventScroll: true });
    };

    const onFocusOut = (event: FocusEvent) => {
        const root = rootRef.current;
        const next = event.relatedTarget;
        if (root && next instanceof Node && root.contains(next)) return;
        menuRef.current?.hidePopover();
    };

    return (
        <div
            class="DropdownMenu dropdown"
            ref={rootRef}
            onKeyDown={onKeyDown}
            onFocusOut={onFocusOut}
        >
            {trigger ? (
                <Button
                    type="button"
                    class="dropdown-trigger dropdown-trigger-labeled text-rem-0-8 font-semibold py-1 pl-2 pr-7"
                    aria-label={label}
                    aria-haspopup="menu"
                    aria-expanded={open}
                    aria-controls={menuId}
                    aria-pressed={pressed}
                    popovertarget={menuId}
                    disabled={disabled}
                >
                    {trigger}
                </Button>
            ) : (
                <ToolbarButton
                    label={label}
                    icon={icon}
                    size={size}
                    pressed={pressed}
                    disabled={disabled}
                    hasPopup="menu"
                    expanded={open}
                    controls={menuId}
                    popoverTarget={menuId}
                    class="dropdown-trigger"
                />
            )}
            <div
                id={menuId}
                class={`dropdown-menu m-0 p-1${menuClass ? ` ${menuClass}` : ""}`}
                popover="auto"
                role={items.length > 0 && !children ? "menu" : "group"}
                aria-label={label}
                ref={menuRef}
                onBeforeToggle={onBeforeToggle}
                onToggle={onToggle}
                onClick={(event: MouseEvent) => {
                    const button =
                        event.target instanceof Element
                            ? event.target.closest("button")
                            : null;
                    if (
                        !(button instanceof HTMLButtonElement) ||
                        button.disabled ||
                        button.classList.contains("dropdown-item") ||
                        button.dataset.closeOnSelect === "false"
                    )
                        return;
                    menuRef.current?.hidePopover();
                }}
            >
                {items.map((item) => {
                    const toggle = typeof item.pressed === "boolean";
                    return (
                        <Button
                            type="button"
                            class="dropdown-item text-rem-0-85 font-semibold py-2 px-2.5"
                            role={toggle ? "menuitemcheckbox" : "menuitem"}
                            aria-label={item.label}
                            aria-checked={toggle ? item.pressed : undefined}
                            disabled={item.disabled}
                            onClick={() => {
                                if (item.disabled) return;
                                item.onSelect();
                                if (item.closeOnSelect !== false)
                                    menuRef.current?.hidePopover();
                            }}
                        >
                            <Icon name={item.icon} size={item.size ?? 18} />
                            <span>{item.label}</span>
                        </Button>
                    );
                })}
                {children}
            </div>
        </div>
    );
}
