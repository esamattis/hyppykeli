import { renderToString } from "preact-render-to-string";
import { LandingPage } from "#app/landing/LandingPage.tsx";

/** Called by vite/prerenderLanding.ts. Runs in Node, without browser APIs. */
export function prerender() {
    return renderToString(<LandingPage />);
}
