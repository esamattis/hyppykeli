import { expect, test } from "@playwright/test";
import { openMobileView } from "./mobile-view.ts";

function collectWarnings(page) {
    const warnings: string[] = [];
    page.on("console", (message) => {
        if (message.type() === "warning") {
            warnings.push(message.text());
        }
    });

    const matching = (text: string) =>
        warnings.filter((warning) => warning.includes(text));

    return { matching };
}

test.beforeEach(async ({ page }) => {
    await page.route(
        (url) => url.hostname !== "127.0.0.1",
        (route) => route.abort(),
    );
});

test("invalid overrides are logged once, not on every query change", async ({
    page,
}) => {
    await openMobileView(page, "jump-run");
    const { matching } = collectWarnings(page);
    await page.goto(
        "/dz/?name=Test&MANUAL_ground_obs=broken&MANUAL_upper_winds=broken&MANUAL_metar=broken",
    );
    await expect(page.locator("#dropzone-map h2")).toBeVisible();

    await page.evaluate(async () => {
        const { navigateQs } = await import("/src/state/query.ts");
        for (let zoom = 10; zoom < 15; zoom++) {
            navigateQs({ map_zoom: String(zoom) }, { replace: true });
            await new Promise(requestAnimationFrame);
        }

        const { getMapWindData } = await import("/src/map/windData.ts");
        const { METARS, OBSERVATIONS } = await import("/src/weather/state.ts");
        getMapWindData();
        return [METARS.value, OBSERVATIONS.value];
    });

    await expect
        .poll(() => matching("Ignoring invalid MANUAL_upper_winds").length)
        .toBe(1);
    expect(matching("Ignoring invalid MANUAL_ground_obs")).toHaveLength(1);
    expect(matching("Ignoring invalid MANUAL_metar")).toHaveLength(1);
});

test("unreadable saved dropzones are logged", async ({ page }) => {
    const { matching } = collectWarnings(page);
    await page.addInitScript(() =>
        localStorage.setItem("saved_dzs", "{broken"),
    );
    await page.goto("/dz/?name=Test");

    await expect
        .poll(() => matching("Saved dropzones cannot be read").length)
        .toBeGreaterThan(0);
});

test("failed and invalid location lookups are rejected, unnamed ones are not", async ({
    page,
}) => {
    await page.route("https://nominatim.openstreetmap.org/reverse**", (route) =>
        route.fulfill({ json: { error: "Unable to geocode" } }),
    );
    await page.route("https://api.open-meteo.com/v1/elevation**", (route) => {
        const latitude = new URL(route.request().url()).searchParams.get(
            "latitude",
        );
        if (latitude === "1") {
            return route.fulfill({ status: 500, body: "" });
        }

        const elevation = latitude === "2" ? "invalid" : [-3];
        return route.fulfill({ json: { elevation } });
    });
    await page.goto("/");

    const results = await page.evaluate(async () => {
        const { fetchElevation, fetchLocationName } =
            await import("/src/landing/api.ts");
        const { signal } = new AbortController();
        const outcome = (promise) =>
            promise.catch((error) => `${error.name}: ${error.message}`);

        return {
            unnamed: await outcome(
                fetchLocationName({ lat: "3", lon: "0" }, signal),
            ),
            httpError: await outcome(
                fetchElevation({ lat: "1", lon: "0" }, signal),
            ),
            invalid: await outcome(
                fetchElevation({ lat: "2", lon: "0" }, signal),
            ),
            belowSeaLevel: await outcome(
                fetchElevation({ lat: "3", lon: "0" }, signal),
            ),
        };
    });

    expect(results.unnamed).toBe("");
    expect(results.httpError).toContain("HTTP 500");
    expect(results.invalid).toContain("ZodError");
    expect(results.belowSeaLevel).toBe("");
});
