import { useState } from "preact/hooks";
import { LanguageSwitch } from "#app/app/LanguageSwitch.tsx";
import { ThemeToggle } from "#app/app/ThemeToggle.tsx";
import type { LandingCoordinateSelection } from "#app/landing/api.ts";
import { Sun } from "#app/landing/artwork/Sun.tsx";
import { LandingBackdrop } from "#app/landing/backdrop/LandingBackdrop.tsx";
import { CreateDropzoneForm } from "#app/landing/CreateDropzoneForm.tsx";
import { Dropzones } from "#app/landing/Dropzones.tsx";
import { Introduction } from "#app/landing/Introduction.tsx";
import { Tooltips } from "#app/shared/Tooltips.tsx";

/** The whole front page. Prerendered at build time and hydrated in main.tsx. */
export function LandingPage() {
    const [coordinates, setCoordinates] =
        useState<LandingCoordinateSelection | null>(null);

    return (
        <div class="relative isolate pt-68 pb-60 desktop:pt-104 desktop:pb-110">
            <LandingBackdrop />
            {/* Keep the title and the controls on one row on phones. */}
            <header class="landing-header absolute inset-x-0 top-0 mx-auto flex max-w-[960px] items-center justify-between gap-3 p-4 desktop:px-0 desktop:pt-8">
                <h1 class="relative isolate m-0 max-[420px]:text-2xl">
                    <DaySun />
                    Hyppykeli
                </h1>
                <div class="landing-controls flex items-center gap-2">
                    <LanguageSwitch compact />
                    <ThemeToggle />
                </div>
            </header>
            <main class="LandingPage content mx-3 max-w-[960px] rounded-panel border border-border bg-surface p-5 pt-1 shadow-panel min-[984px]:mx-auto desktop:p-8 desktop:pt-4">
                <Introduction />
                <Dropzones
                    onSelect={(lat, lon) => setCoordinates({ lat, lon })}
                />
                <CreateDropzoneForm coordinates={coordinates} />
            </main>
            <Tooltips />
        </div>
    );
}

/** Shines behind the title in the light theme. ExitScene has the sunset. */
function DaySun() {
    return (
        <svg
            class="pointer-events-none absolute top-[14%] left-[8%] -z-10 w-26 -translate-1/2 overflow-visible desktop:w-46 dark:hidden"
            viewBox="-92 -92 184 184"
            aria-hidden="true"
        >
            <Sun x={0} y={0} />
        </svg>
    );
}
