import "./Button.css";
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
            class={`Button font-semibold ${className ?? ""}`}
        >
            {children}
        </button>
    );
}
