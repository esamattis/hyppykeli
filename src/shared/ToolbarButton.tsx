import { cn } from "#app/shared/cn.ts";
import { Button } from "#app/shared/Button.tsx";
import { Icon } from "#app/shared/icons.tsx";
import type { IconProps } from "#app/shared/icons.tsx";

interface ToolbarButtonProps {
    showTooltip?: boolean;
    label: string;
    icon: IconProps["name"];
    size?: IconProps["size"];
    class?: string;
    pressed?: boolean;
    disabled?: boolean;
    hasPopup?: "dialog" | "menu";
    expanded?: boolean;
    controls?: string;
    popoverTarget?: string;
    onClick?: () => void;
}

export function ToolbarButton({
    label,
    icon,
    size = 18,
    class: className,
    pressed,
    disabled = false,
    hasPopup,
    expanded,
    controls,
    popoverTarget,
    showTooltip = true,
    onClick,
}: ToolbarButtonProps) {
    return (
        <Button
            type="button"
            class={cn(
                "ToolbarButton arrow-action inline-flex size-9 items-center justify-center border-0 bg-transparent p-0 text-xs text-text",
                "hover:bg-surface-hover aria-pressed:text-primary",
                className,
            )}
            aria-label={label}
            data-tooltip={showTooltip ? label : undefined}
            aria-pressed={pressed}
            aria-expanded={expanded}
            aria-controls={controls}
            aria-haspopup={hasPopup}
            popovertarget={popoverTarget}
            disabled={disabled}
            onClick={onClick}
        >
            <Icon name={icon} size={size} />
        </Button>
    );
}
