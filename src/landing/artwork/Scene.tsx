import type { ComponentChildren } from "preact";
import { cn } from "#app/shared/cn.ts";

const SIZES = {
    phone: { width: 390, height: 320 },
    desktop: { width: 1440, height: 480 },
};

/**
 * One composition of a scene. It is as tall as its container and centered in
 * it. Narrow screens crop the sides and wide screens show what is drawn outside
 * the view box, so figures keep their size at every width.
 */
export function Scene({
    layout,
    children,
}: {
    layout: keyof typeof SIZES;
    children: ComponentChildren;
}) {
    const { width, height } = SIZES[layout];

    return (
        <svg
            class={cn(
                "absolute top-0 left-1/2 h-full w-auto max-w-none -translate-x-1/2 overflow-visible",
                layout === "phone" ? "desktop:hidden" : "hidden desktop:block",
            )}
            viewBox={`0 0 ${width} ${height}`}
            width={width}
            height={height}
            aria-hidden="true"
        >
            {children}
        </svg>
    );
}
