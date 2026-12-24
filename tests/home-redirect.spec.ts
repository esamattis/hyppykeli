import { expect, test, type Page } from "@playwright/test";

const DROPZONE_URL = "/dz/?name=EFUT&fmisid=101191&lat=60.9&lon=26.9";

function readPreviousDropzone(page: Page) {
    return page.evaluate(() => localStorage.getItem("previous_dz"));
}

test.beforeEach(async ({ context, baseURL }) => {
    await context.route("**/*", (route) =>
        route.request().url().startsWith(baseURL)
            ? route.continue()
            : route.abort(),
    );
});

test("the home link stops the landing page from redirecting", async ({
    page,
}) => {
    await page.goto(DROPZONE_URL);
    await expect.poll(() => readPreviousDropzone(page)).toBe("EFUT");

    // Stay on the page to see that the click itself clears the redirect.
    await page.evaluate(() =>
        document.addEventListener("click", (event) => event.preventDefault()),
    );
    await page.locator(".menu-burger").click();
    await page.getByRole("link", { name: "Etusivulle" }).click();
    expect(await readPreviousDropzone(page)).toBeNull();
});

test("an open weather page does not restore a cleared redirect", async ({
    page,
    context,
}) => {
    const other = await context.newPage();
    await other.clock.install();
    await other.goto(DROPZONE_URL);
    await expect.poll(() => readPreviousDropzone(other)).toBe("EFUT");

    await page.goto(DROPZONE_URL);
    await page.locator(".menu-burger").click();
    await page.getByRole("link", { name: "Etusivulle" }).click();
    await expect(
        page.getByRole("heading", { name: "Luo hyppypaikka" }),
    ).toBeVisible();

    await other.clock.runFor(20_000);
    expect(await readPreviousDropzone(page)).toBeNull();

    await page.goto("/");
    await expect(
        page.getByRole("heading", { name: "Luo hyppypaikka" }),
    ).toBeVisible();
    expect(new URL(page.url()).pathname).toBe("/");
});
