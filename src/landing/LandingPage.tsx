import { useState } from "preact/hooks";
import { LanguageSwitch } from "#app/app/LanguageSwitch.tsx";
import { ThemeToggle } from "#app/app/ThemeToggle.tsx";
import type { LandingCoordinateSelection } from "#app/landing/api.ts";
import { CreateDropzoneForm } from "#app/landing/CreateDropzoneForm.tsx";
import { Dropzones } from "#app/landing/Dropzones.tsx";
import { Introduction } from "#app/landing/Introduction.tsx";
import { Tooltips } from "#app/shared/Tooltips.tsx";

/** The whole front page. Prerendered at build time and hydrated in main.tsx. */
export function LandingPage() {
    const [coordinates, setCoordinates] =
        useState<LandingCoordinateSelection | null>(null);

    return (
        <main class="LandingPage content mx-auto mt-8 mb-25 grid max-w-[960px] rounded-panel border border-border bg-surface p-8 shadow-panel max-[600px]:mx-3 max-[600px]:mt-3 max-[600px]:mb-20 max-[600px]:p-5">
            <div class="landing-header mb-4 flex flex-wrap items-center justify-between gap-3">
                {/* Keep the title and the controls on one row on phones. */}
                <h1 class="m-0 max-[420px]:text-2xl">Hyppykeli</h1>
                <div class="landing-controls flex items-center gap-2">
                    <LanguageSwitch compact />
                    <ThemeToggle />
                </div>
            </div>
            <Introduction />
            <Dropzones onSelect={(lat, lon) => setCoordinates({ lat, lon })} />
            <CreateDropzoneForm coordinates={coordinates} />
            <Tooltips />
        </main>
    );
}
