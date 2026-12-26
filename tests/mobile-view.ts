import type { Page } from "@playwright/test";
import type { MobileView } from "../src/state/mobileView.ts";

/**
 * Show a view of the bottom bar on mobile, now and on later page loads that do
 * not choose one. Does nothing on desktop, which shows every view at once.
 */
export async function openMobileView(page: Page, view: MobileView) {
    if ((page.viewportSize()?.width ?? 0) >= 900) {
        return;
    }

    await page.addInitScript((initial) => {
        const url = new URL(location.href);
        if (url.pathname === "/dz/" && !url.searchParams.has("view")) {
            url.searchParams.set("view", initial);
            history.replaceState(null, "", url);
        }
    }, view);

    if (new URL(page.url(), "http://localhost").pathname === "/dz/") {
        await page.evaluate(async (current) => {
            const { showMobileView } = await import("/src/state/mobileView.ts");
            showMobileView(current);
        }, view);
    }
}

/** On mobile the appearance, screen lock and full screen toggles are in the menu. */
export async function openDisplayControls(page: Page) {
    if ((page.viewportSize()?.width ?? 0) < 900) {
        await page.locator(".menu-burger").click();
    }
}
