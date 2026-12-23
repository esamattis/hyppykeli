import "./LandingPage.css";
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
        <main class="LandingPage content">
            <div class="landing-header mb-4">
                <h1 class="m-0">Hyppykeli</h1>
                <div class="landing-controls">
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
