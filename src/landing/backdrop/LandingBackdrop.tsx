import { DescentMargins } from "#app/landing/backdrop/DescentMargins.tsx";
import { ExitScene } from "#app/landing/backdrop/ExitScene.tsx";
import { LandingScene } from "#app/landing/backdrop/LandingScene.tsx";

/**
 * The page as one jump: exit at the top and landing at the bottom. On desktop
 * the sky continues between them. Phones have the plain page color there,
 * because the card covers nearly all of it.
 */
export function LandingBackdrop() {
    return (
        <div
            class="LandingBackdrop absolute inset-0 -z-10 overflow-hidden from-art-cloud-far to-art-sky-low desktop:bg-linear-to-b"
            aria-hidden="true"
        >
            <div class="absolute inset-x-0 top-0 h-80 bg-linear-to-b from-art-sky-high to-art-sky-low desktop:h-120">
                <ExitScene />
            </div>
            <div class="absolute inset-x-0 top-120 hidden h-60 bg-linear-to-b from-art-haze to-transparent desktop:block" />
            <DescentMargins />
            <div class="absolute inset-x-0 bottom-0 h-80 bg-linear-to-b from-page to-art-sky-low desktop:h-120 desktop:bg-none">
                <LandingScene />
            </div>
        </div>
    );
}
