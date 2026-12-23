import { test, expect } from "@playwright/test";

const savePath =
    "/dz/?name=Vesis&lat=61.14567&lon=25.69214&elevation=150&roadsid=6001&save=1";

test("automatic saving creates and updates a single saved dropzone", async ({
    page,
    baseURL,
}) => {
    await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === new URL(baseURL).origin
            ? route.continue()
            : route.abort(),
    );
    await page.goto(savePath);
    await expect(page.locator("#winds .latest-wind-cell")).toHaveCount(3);
    expect(new URL(page.url()).searchParams.has("save")).toBe(false);
    await page.goto(savePath.replace("elevation=150", "elevation=160"));
    await expect(page.locator("#winds .latest-wind-cell")).toHaveCount(3);
    expect(new URL(page.url()).searchParams.has("save")).toBe(false);
    expect(
        await page.evaluate(() =>
            JSON.parse(localStorage.getItem("saved_dzs")),
        ),
    ).toEqual([
        {
            name: "Vesis",
            lat: "61.14567",
            lon: "25.69214",
            elevation: "160",
            roadsid: "6001",
        },
    ]);
});

test("automatic save failures leave weather usable and report the storage error", async ({
    page,
    baseURL,
}) => {
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await page.route("**/*", (route) =>
        new URL(route.request().url()).origin === new URL(baseURL).origin
            ? route.continue()
            : route.abort(),
    );
    await page.addInitScript(() => {
        const setItem = Storage.prototype.setItem;
        Storage.prototype.setItem = function (key, value) {
            if (key === "saved_dzs") {
                throw new DOMException("Storage is full", "QuotaExceededError");
            }
            setItem.call(this, key, value);
        };
    });
    await page.goto(savePath);
    await expect(page.locator("#winds .latest-wind-cell")).toHaveCount(3);
    await expect(
        page.getByText(/Hyppypaikan tallentaminen.*QuotaExceededError/),
    ).toBeVisible();
    expect(new URL(page.url()).searchParams.has("save")).toBe(false);
    expect(
        await page.evaluate(
            async () =>
                (await import("/src/state/savedDropzones.ts")).SAVED_DZs.value,
        ),
    ).toEqual([]);
    expect(errors).toEqual([]);
});

test("weather modules stay idle until startup and repeated startup polls only once", async ({
    page,
    baseURL,
}) => {
    let forecastRequests = 0;
    await page.clock.install();
    await page.route("**/*", (route) => {
        const url = new URL(route.request().url());
        if (url.pathname === "/startup-test") {
            return route.fulfill({
                contentType: "text/html",
                body: "<!doctype html>",
            });
        }
        if (url.hostname === "opendata.fmi.fi") {
            forecastRequests++;
            return route.fulfill({
                contentType: "application/xml",
                path: "tests/fixtures/forecast.xml",
            });
        }
        if (url.origin !== new URL(baseURL).origin) {
            return route.abort();
        }
        return route.continue();
    });
    await page.goto("/startup-test?lat=62&lon=25");
    await page.evaluate(async () => {
        await import("/src/weather/state.ts");
        await import("/src/map/windData.ts");
        await import("/src/app/start.ts");
    });
    await page.clock.runFor(60_000);
    expect(forecastRequests).toBe(0);

    await page.evaluate(async () => {
        const { startApp } = await import("/src/app/start.ts");
        startApp();
        startApp();
    });
    await expect.poll(() => forecastRequests).toBe(1);
    // Let the initial refresh finish before advancing the polling interval.
    await expect
        .poll(() =>
            page.evaluate(async () => {
                const { LOADING, FORECASTS } =
                    await import("/src/weather/state.ts");
                return LOADING.value === 0 && FORECASTS.value.length > 0;
            }),
        )
        .toBe(true);
    await page.evaluate(async () => {
        const { updateWeatherData } = await import("/src/weather/refresh.ts");
        await updateWeatherData();
        const { FORECASTS, STALE_FORECASTS, LOADING, ERRORS } =
            await import("/src/weather/state.ts");
        window.weatherChanges = [];
        for (const state of [FORECASTS, STALE_FORECASTS, LOADING, ERRORS]) {
            let initial = true;
            state.subscribe(() => {
                if (!initial) {
                    window.weatherChanges.push("changed");
                }
                initial = false;
            });
        }
    });
    await page.clock.runFor(5_000);
    await page.evaluate(async () => {
        const { updateWeatherData } = await import("/src/weather/refresh.ts");
        await updateWeatherData();
    });
    expect(forecastRequests).toBe(1);
    expect(await page.evaluate(() => window.weatherChanges)).toEqual([]);
    // Expire the forecast cache before the next scheduled poll.
    const expired = await page.evaluate(() => Date.now() + 10 * 60_000);
    await page.clock.setSystemTime(expired);
    await page.clock.runFor(5_000);
    await expect.poll(() => forecastRequests).toBe(2);
    await page.evaluate(async () => {
        const { updateWeatherData } = await import("/src/weather/refresh.ts");
        await updateWeatherData();
    });
    // Focus, visibility, and page restoration all use the same cache rules.
    for (const event of ["focus", "visibilitychange", "pageshow"]) {
        const expired = await page.evaluate(() => Date.now() + 10 * 60_000);
        await page.clock.setSystemTime(expired);
        const previousRequests = forecastRequests;
        await page.evaluate((event) => {
            if (event === "visibilitychange") {
                Object.defineProperty(document, "visibilityState", {
                    configurable: true,
                    value: "visible",
                });
                document.dispatchEvent(new Event(event));
            } else if (event === "pageshow") {
                window.dispatchEvent(
                    new PageTransitionEvent(event, { persisted: true }),
                );
            } else {
                window.dispatchEvent(new Event(event));
            }
        }, event);
        await expect.poll(() => forecastRequests).toBe(previousRequests + 1);
        await page.evaluate(async () => {
            const { updateWeatherData } =
                await import("/src/weather/refresh.ts");
            await updateWeatherData();
        });
    }
});
