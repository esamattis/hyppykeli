import type { ComponentChildren } from "preact";

/** Bob gently in the air. The delay keeps neighbors out of step. */
export function Floating({
    delay = 0,
    children,
}: {
    /** Seconds. */
    delay?: number;
    children: ComponentChildren;
}) {
    return (
        <g
            class="motion-safe:animate-art-float"
            style={{ animationDelay: `${-delay}s` }}
        >
            {children}
        </g>
    );
}

/** Slide slowly sideways, for clouds. */
export function Drifting({ children }: { children: ComponentChildren }) {
    return <g class="motion-safe:animate-art-drift">{children}</g>;
}
