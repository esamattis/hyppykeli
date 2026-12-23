import { cn } from "#app/shared/cn.ts";
import type { ComponentChildren } from "preact";

/** The heading row of a card: a title on the left and its source on the right. */
export function CardHeading({
    class: className,
    children,
}: {
    class?: string;
    children?: ComponentChildren;
}) {
    return (
        <div
            class={cn(
                "card-heading mb-4 flex items-start justify-between gap-3",
                className,
            )}
        >
            {children}
        </div>
    );
}
