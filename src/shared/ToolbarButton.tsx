import "./ToolbarButton.css";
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
            class={`ToolbarButton arrow-action p-0 text-rem-0-75${className ? ` ${className}` : ""}`}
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
