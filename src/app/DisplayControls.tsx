import { FullscreenToggle } from "#app/app/FullscreenToggle.tsx";
import { ThemeToggle } from "#app/app/ThemeToggle.tsx";
import { WakeLockToggle } from "#app/app/WakeLockToggle.tsx";
import { cn } from "#app/shared/cn.ts";

/** Appearance, screen lock and full screen: in the header, or the mobile menu. */
export function DisplayControls({ class: className }: { class?: string }) {
    return (
        <span class={cn("DisplayControls flex shrink-0", className)}>
            <ThemeToggle />
            <WakeLockToggle />
            <FullscreenToggle />
        </span>
    );
}
