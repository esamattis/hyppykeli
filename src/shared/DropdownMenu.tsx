import { cn } from "#app/shared/cn.ts";
import { Button } from "#app/shared/Button.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { useMenuPosition } from "#app/shared/dropdownPosition.ts";
import { handleMenuKey } from "#app/shared/menuKeyboard.ts";
import { useEscapeToHide } from "#app/shared/useEscapeToHide.ts";
import { useId, useRef, useState } from "preact/hooks";
import type { ComponentChildren } from "preact";
import type { IconProps } from "#app/shared/icons.tsx";

/** Draws the small open-menu arrow in the corner of the trigger. */
const TRIGGER =
    "dropdown-trigger relative after:pointer-events-none after:absolute after:right-[3px] after:bottom-[3px] after:border-x-[3px] after:border-t-4 after:border-x-transparent after:border-t-current aria-expanded:bg-surface-hover aria-pressed:bg-surface-hover";

const LABELED_TRIGGER =
    "dropdown-trigger-labeled inline-flex min-h-10 items-center justify-start gap-2 border-0 bg-transparent py-1 pr-7 pl-2 text-start text-xs text-text after:top-1/2 after:right-2.5 after:bottom-auto after:-translate-y-1/2";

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
    triggerClass?: string;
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
            class={cn(
                "dropdown-item flex min-h-10 w-full items-center gap-2.5 border-0 bg-transparent px-2.5 py-2 text-start text-sm leading-[1.3] whitespace-normal text-text",
                "hover:bg-transparent hover:enabled:bg-surface-hover focus-visible:bg-surface-hover aria-checked:bg-surface-hover aria-checked:text-primary",
            )}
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
    triggerClass,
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
            class="DropdownMenu dropdown relative inline-flex"
            ref={rootRef}
            onKeyDown={onKeyDown}
            onFocusOut={onFocusOut}
        >
            {trigger ? (
                <Button
                    type="button"
                    class={cn(TRIGGER, LABELED_TRIGGER, triggerClass)}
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
                    class={cn(TRIGGER, triggerClass)}
                />
            )}
            <div
                id={menuId}
                class={cn(
                    "dropdown-menu pointer-events-auto fixed inset-auto m-0 max-h-[calc(100vh-16px)] w-max max-w-[min(22rem,calc(100vw-16px))] flex-col gap-0.5 overflow-auto rounded-sm border border-border bg-surface p-1 text-text shadow-floating open:flex",
                    menuClass,
                )}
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
