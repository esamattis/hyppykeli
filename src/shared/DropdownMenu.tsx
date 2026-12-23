import "./DropdownMenu.css";
import { Button } from "#app/shared/Button.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { useMenuPosition } from "#app/shared/dropdownPosition.ts";
import { handleMenuKey } from "#app/shared/menuKeyboard.ts";
import { useEscapeToHide } from "#app/shared/useEscapeToHide.ts";
import { useId, useRef, useState } from "preact/hooks";
import type { ComponentChildren } from "preact";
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

function DropdownItem({
    item,
    onClose,
}: {
    item: DropdownMenuItem;
    onClose: () => void;
}) {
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
                if (item.disabled) {
                    return;
                }

                item.onSelect();
                if (item.closeOnSelect !== false) {
                    onClose();
                }
            }}
        >
            <Icon name={item.icon} size={item.size ?? 18} />
            <span>{item.label}</span>
        </Button>
    );
}

/**
 * Whether a click closes the menu because it hit a button among the supplied
 * children. Menu items close it themselves.
 */
function isClosingClick(target: EventTarget | null) {
    const button = target instanceof Element ? target.closest("button") : null;

    return (
        button instanceof HTMLButtonElement &&
        !button.disabled &&
        !button.classList.contains("dropdown-item") &&
        button.dataset.closeOnSelect !== "false"
    );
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
    const position = useMenuPosition(rootRef, menuRef, open);
    const escape = useEscapeToHide(menuRef);

    const closeMenu = () => {
        menuRef.current?.hidePopover();
    };

    const onBeforeToggle = (event: Event) => {
        if (!(event instanceof ToggleEvent) || event.newState !== "open") {
            return;
        }

        // The menu is measurable after opening. Position it before the first
        // paint rather than waiting for the asynchronously dispatched toggle.
        requestAnimationFrame(position);
    };

    const onToggle = (event: Event) => {
        if (!(event instanceof ToggleEvent)) {
            return;
        }

        const next = event.newState === "open";
        setOpen(next);
        escape.stop();
        if (!next) {
            return;
        }

        position();
        escape.listen();
    };

    const onKeyDown = (event: KeyboardEvent) => {
        if (menuRef.current) {
            handleMenuKey(menuRef.current, event);
        }
    };

    const onFocusOut = (event: FocusEvent) => {
        const root = rootRef.current;
        const next = event.relatedTarget;
        if (root && next instanceof Node && root.contains(next)) {
            return;
        }

        closeMenu();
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
                    if (isClosingClick(event.target)) {
                        closeMenu();
                    }
                }}
            >
                {items.map((item) => (
                    <DropdownItem item={item} onClose={closeMenu} />
                ))}
                {children}
            </div>
        </div>
    );
}
