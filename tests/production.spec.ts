import { readdirSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

// These run against the built site, see playwright.config.ts.

/** Published path of a hashed build file, for example "DropzoneMap" + "js". */
function builtFile(name: string, extension: string) {
    const file = readdirSync("dist/static").find(
        (file) => file.startsWith(`${name}-`) && file.endsWith(extension),
    );
    if (!file) {
        throw new Error(`No ${name} ${extension} in the build`);
    }
    return `/static/${file}`;
}

function collectErrors(page: Page) {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    return errors;
}

test.describe("without JavaScript", () => {
    test.use({ javaScriptEnabled: false });

    test("the landing page has its content, links, and metadata", async ({
        page,
    }) => {
        await page.goto("/");
        await expect(
            page.getByText("Hyppykeli.fi is a weather service for skydivers"),
        ).toBeVisible();
        // The other language is in the markup, but not shown.
        const finnish = page.getByText(
            "Hyppykeli.fi on laskuvarjohyppääjien sääpalvelu",
        );
        await expect(finnish).toHaveCount(1);
        await expect(finnish).toBeHidden();
        await expect(
            page.getByRole("link", { name: "EFJY Tikkakoski Jyväskylä" }),
        ).toHaveAttribute("href", /^\/dz\/\?.*icaocode=EFJY/);
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
            "content",
            /laskuvarjo/i,
        );
        await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
            "href",
            "https://hyppykeli.fi/",
        );
    });
});

test("the prerendered page switches to the visitor's language and theme", async ({
    page,
    baseURL,
}) => {
    const errors = collectErrors(page);
    await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === baseURL
            ? route.continue()
            : route.abort(),
    );
    await page.addInitScript(() => localStorage.setItem("theme", "dark"));
    await page.goto("/");
    await expect(page.locator("html")).toHaveAttribute("lang", "fi");
    await expect(
        page.getByText("Hyppykeli.fi on laskuvarjohyppääjien sääpalvelu"),
    ).toBeVisible();
    await expect(page.getByText("Hyppykeli.fi is a weather")).toBeHidden();
    await expect(
        page.getByRole("heading", { name: "Hyppypaikat" }),
    ).toBeVisible();
    // Attributes are not patched by hydration, so check one from each source.
    await expect(page.locator(".theme-toggle")).toHaveAccessibleName(/Tumma/);
    await expect(page.locator("#get-location")).toBeEnabled();
    await expect(page.locator("main")).toHaveCount(1);
    await expect(page.locator(".leaflet-container")).toHaveCount(1);
    expect(errors).toEqual([]);
});

test("the dropzone page renders the weather before the map has loaded", async ({
    page,
    baseURL,
}) => {
    let releaseModule = () => {};
    let releaseStyles = () => {};
    const moduleReady = new Promise<void>((resolve) => {
        releaseModule = resolve;
    });
    const stylesReady = new Promise<void>((resolve) => {
        releaseStyles = resolve;
    });
    const errors = collectErrors(page);
    const mapScript = builtFile("DropzoneMap", ".js");
    const mapStyles = builtFile("DropzoneMap", ".css");
    await page.route("**/*", async (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== baseURL) {
            return route.abort();
        }
        if (url.pathname === mapScript) {
            await moduleReady;
        }
        if (url.pathname === mapStyles) {
            await stylesReady;
        }
        return route.continue();
    });
    await page.goto("/dz/?lat=62&lon=25", { waitUntil: "domcontentloaded" });
    await expect(page.locator("#winds .latest-wind-cell")).toHaveCount(3);
    await expect(page.locator("#dropzone-map")).toHaveAttribute(
        "aria-busy",
        "true",
    );
    releaseModule();
    await page.waitForResponse((response) =>
        response.url().endsWith(mapScript),
    );
    await expect(page.locator(".dz-map")).toHaveCount(0);
    releaseStyles();
    await expect(page.locator(".leaflet-container")).toHaveCount(1);
    expect(errors).toEqual([]);
});

test("map stylesheet failures leave the weather usable and can be retried", async ({
    page,
    baseURL,
}) => {
    let stylesheetRequests = 0;
    const mapStyles = builtFile("DropzoneMap", ".css");
    await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.origin !== baseURL) {
            return route.abort();
        }
        if (url.pathname === mapStyles && ++stylesheetRequests === 1) {
            return route.abort();
        }
        return route.continue();
    });
    await page.goto("/dz/?lat=62&lon=25");
    await expect(page.locator("#winds .latest-wind-cell")).toHaveCount(3);
    await page
        .locator("#dropzone-map")
        .getByRole("button", { name: "Yritä uudelleen" })
        .click();
    await expect(page.locator(".leaflet-container")).toHaveCount(1);
    expect(stylesheetRequests).toBe(2);
});
