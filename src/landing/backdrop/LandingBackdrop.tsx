import { DescentMargins } from "#app/landing/backdrop/DescentMargins.tsx";
import { ExitScene } from "#app/landing/backdrop/ExitScene.tsx";
import { LandingScene } from "#app/landing/backdrop/LandingScene.tsx";
import { cn } from "#app/shared/cn.ts";

/**
 * The page as one jump: exit at the top and landing at the bottom. On desktop
 * the sky continues between them. Phones have the plain page color there,
 * because the card covers nearly all of it.
 */
export function LandingBackdrop() {
    return (
        <div
            class="LandingBackdrop absolute inset-0 -z-10 overflow-hidden from-art-sky-below to-art-sky-low desktop:bg-linear-to-b"
            aria-hidden="true"
        >
            <div class="absolute inset-x-0 top-0 h-80 bg-linear-to-b from-art-sky-high to-art-sky-low desktop:h-120">
                <HorizonGlow class="inset-y-1/4" />
                <ExitScene />
            </div>
            <div class="absolute inset-x-0 top-120 hidden h-60 bg-linear-to-b from-art-haze to-transparent desktop:block" />
            <DescentMargins />
            <div class="absolute inset-x-0 bottom-0 h-80 bg-linear-to-b from-page to-art-sky-low desktop:h-120 desktop:bg-none">
                <HorizonGlow class="top-0 bottom-1/6" />
                <LandingScene />
            </div>
        </div>
    );
}

/** Sunset colors in the sky, ending behind the clouds or the shore. */
function HorizonGlow({ class: className }: { class: string }) {
    return (
        <div
            class={cn(
                "absolute inset-x-0 hidden bg-linear-to-t from-art-sunset to-transparent dark:block",
                className,
            )}
        />
    );
}
