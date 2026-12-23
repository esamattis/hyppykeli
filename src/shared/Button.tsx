import { cn } from "#app/shared/cn.ts";
import type { JSX } from "preact";

type ButtonProps = JSX.IntrinsicElements["button"] & {
    "data-tooltip"?: string;
};

export function Button({
    children,
    class: className,
    type = "button",
    ...props
}: ButtonProps) {
    return (
        <button
            {...props}
            type={type}
            class={cn(
                "Button cursor-pointer rounded-sm border border-border bg-surface-hover px-3.5 py-2 font-semibold text-primary transition-[background-color] duration-150",
                "hover:bg-sky disabled:cursor-default disabled:opacity-50",
                className,
            )}
        >
            {children}
        </button>
    );
}
