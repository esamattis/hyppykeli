import { expect, test } from "@playwright/test";

const PATH = "/dz/?lat=62&lon=25&name=Test";

test.beforeEach(async ({ page, baseURL }) => {
    await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === new URL(baseURL).origin
            ? route.continue()
            : route.abort(),
    );
    await page.addInitScript(() => localStorage.setItem("language", "en"));
});

const CARDS = {
    Winds: ["#winds", "#high-winds-today"],
    Charts: ["#forecasts-graph"],
    Clouds: ["#clouds"],
    "Jump run": ["#dropzone-map"],
};

test("bottom bar buttons show only their own cards on mobile", async ({
    page,
    isMobile,
}) => {
    test.skip(!isMobile, "Desktop has no bottom bar");
    await page.setViewportSize({ width: 360, height: 740 });
    await page.goto(PATH);
    const bar = page.getByRole("navigation", { name: "Views" });

    const expectView = async (name: string) => {
        await expect(
            bar.getByRole("button", { name, exact: true }),
        ).toHaveAttribute("aria-current", "page");
        for (const [view, cards] of Object.entries(CARDS)) {
            for (const card of cards) {
                await expect(page.locator(card)).toBeVisible({
                    visible: view === name,
                });
            }
        }
    };

    await expectView("Winds");
    for (const name of ["Charts", "Clouds", "Jump run", "Winds", "Clouds"]) {
        await bar.getByRole("button", { name, exact: true }).click();
        await expectView(name);
    }

    await page.reload();
    await expectView("Clouds");
    expect(
        await page.evaluate(() => document.documentElement.scrollWidth),
    ).toBe(360);
});

test("the elevation is on the landing page and only on the desktop title", async ({
    page,
    isMobile,
}) => {
    await page.goto(`${PATH}&elevation=103.3`);
    await expect(page.locator(".title-elevation")).toBeVisible({
        visible: !isMobile,
    });

    await page.goto("/?no_redirect");
    await expect(
        page.locator(".dz-list a").filter({ hasText: "EFUT" }),
    ).toContainText("Kouvola · 103 m above sea level");
});

test("the menu opens above the bottom bar and closes with a view", async ({
    page,
    isMobile,
}) => {
    test.skip(!isMobile, "Desktop has no bottom bar");
    await page.goto(`${PATH}&view=jump-run`);
    const menu = page.locator(".side-menu");
    const bar = page.locator(".bottom-bar");
    await bar.getByRole("button", { name: "Menu" }).click();
    await expect(menu).toBeInViewport();
    for (const toggle of [".theme-toggle", ".fullscreen-toggle"]) {
        await expect(menu.locator(toggle)).toBeVisible();
        await expect(page.locator(toggle)).toHaveCount(1);
    }
    await bar.getByRole("button", { name: "Charts" }).click();
    await expect(menu).not.toBeInViewport();
    await expect(page.locator("#forecasts-graph")).toBeVisible();
});

test("the mobile jump run fills its view and expands to the full screen", async ({
    page,
    isMobile,
}) => {
    test.skip(!isMobile, "Desktop expands the map to the full window");
    await page.goto(`${PATH}&view=jump-run`);
    const bar = page.locator(".bottom-bar");
    const map = page.locator("#dropzone-map");
    const toggle = page.locator(".window-toggle");
    const isFullscreen = () =>
        page.evaluate(() => !!document.fullscreenElement);
    await expect(toggle).toHaveAccessibleName("Enter fullscreen");

    const barTop = (await bar.boundingBox()).y;
    const bounds = await map.boundingBox();
    expect(bounds.y).toBe(0);
    expect(bounds.y + bounds.height).toBeCloseTo(barTop, 0);

    await toggle.click();
    await expect.poll(isFullscreen).toBe(true);
    await expect(bar).toHaveCount(0);
    await toggle.click();
    await expect.poll(isFullscreen).toBe(false);
    await expect(bar).toBeVisible();

    // The system can also leave the full screen, such as with a back gesture.
    await toggle.click();
    await expect.poll(isFullscreen).toBe(true);
    await page.evaluate(() => document.exitFullscreen());
    await expect(bar).toBeVisible();
    await expect(map).toBeVisible();
});

test("a shared full-screen map returns to the jump run view", async ({
    page,
    isMobile,
}) => {
    test.skip(!isMobile, "Desktop expands the map to the full window");
    await page.goto(`${PATH}&map_full_window=true`);
    await expect(page.locator("#dropzone-map")).toBeVisible();
    await expect(page.locator(".bottom-bar")).toHaveCount(0);
    await page.locator(".window-toggle").click();
    await expect(page.locator(".bottom-bar")).toBeVisible();
    await expect(page.locator("#dropzone-map")).toBeVisible();
});

test("resizing between mobile and desktop switches the layout", async ({
    page,
}) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.goto(PATH);
    const everyCard = Object.values(CARDS).flat();
    for (const card of everyCard) {
        await expect(page.locator(card)).toBeVisible();
    }
    await expect(page.locator(".bottom-bar")).toHaveCount(0);

    await page.setViewportSize({ width: 412, height: 800 });
    await expect(page.locator(".bottom-bar")).toBeVisible();
    await expect(page.locator("#clouds")).toBeHidden();

    await page.setViewportSize({ width: 1280, height: 900 });
    for (const card of everyCard) {
        await expect(page.locator(card)).toBeVisible();
    }
});

test("opening the charts draws them in place without an animation", async ({
    page,
    isMobile,
}) => {
    test.skip(!isMobile, "Desktop shows the charts from the start");
    await page.goto(
        `${PATH}&MANUAL_ground_obs=6,3,194,5;8,4,193,15;4,2,190,25`,
    );
    await expect(page.locator("#observations-graph")).toBeAttached();

    const frames = await page.evaluate(async () => {
        const canvas = document.querySelector<HTMLCanvasElement>(
            "#observations-graph canvas",
        );
        const blank = (image: string) => {
            const empty = document.createElement("canvas");
            empty.width = canvas.width;
            empty.height = canvas.height;
            return image === empty.toDataURL();
        };

        document
            .querySelectorAll<HTMLButtonElement>(".bottom-bar button")[1]
            .click();

        const drawn = new Set<string>();
        const end = performance.now() + 1500;
        while (performance.now() < end) {
            await new Promise(requestAnimationFrame);
            const image = canvas.toDataURL();
            if (canvas.clientWidth > 0 && canvas.width > 0 && !blank(image)) {
                drawn.add(image);
            }
        }
        return drawn.size;
    });
    expect(frames).toBe(1);
});

test("a whole chart fits between the title and the bottom bar", async ({
    page,
    isMobile,
}) => {
    test.skip(!isMobile, "Desktop shows the charts side by side");
    await page.goto(
        `${PATH}&view=charts&MANUAL_ground_obs=6,3,194,5;8,4,193,15`,
    );
    const card = page.locator("#observations-graph");

    for (const height of [640, 740, 915]) {
        await page.setViewportSize({ width: 360, height });
        // The manual mode banner above the title is not there normally.
        await page
            .locator(".page-header")
            .evaluate((header) => header.scrollIntoView());
        const bounds = await card.boundingBox();
        const bar = await page.locator(".bottom-bar").boundingBox();
        const legend = await card.locator(".chart-legend").boundingBox();
        const canvas = await card.locator("canvas").boundingBox();

        const gap = bar.y - (bounds.y + bounds.height);
        expect(gap).toBeGreaterThanOrEqual(0);
        expect(gap).toBeLessThan(100);
        expect(legend.y + legend.height).toBeLessThan(bounds.y + bounds.height);
        expect(canvas.height).toBeGreaterThan(280);
    }
});
