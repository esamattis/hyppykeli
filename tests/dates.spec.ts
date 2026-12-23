import { expect, test } from "@playwright/test";

// Finland changes its clocks on the last Sunday of March and October.
test.use({ timezoneId: "Europe/Helsinki" });

for (const { now, date, expected } of [
    {
        now: "2026-01-15T12:00+02:00",
        date: "2026-01-15T23:59+02:00",
        expected: "tänään",
    },
    {
        now: "2026-01-15T23:59+02:00",
        date: "2026-01-16T00:00+02:00",
        expected: "huomenna",
    },
    {
        now: "2026-01-31T12:00+02:00",
        date: "2026-02-01T12:00+02:00",
        expected: "huomenna",
    },
    {
        now: "2026-01-30T12:00+02:00",
        date: "2026-02-01T12:00+02:00",
        expected: "ylihuomenna",
    },
    {
        now: "2026-12-31T12:00+02:00",
        date: "2027-01-01T12:00+02:00",
        expected: "huomenna",
    },
    {
        now: "2026-03-28T23:30+02:00",
        date: "2026-03-29T23:30+03:00",
        expected: "huomenna",
    },
    {
        now: "2026-10-24T00:30+03:00",
        date: "2026-10-25T23:30+02:00",
        expected: "huomenna",
    },
    {
        now: "2026-01-15T12:00+02:00",
        date: "2026-02-15T12:00+02:00",
        expected: "",
    },
    {
        now: "2026-01-15T12:00+02:00",
        date: "2026-02-16T12:00+02:00",
        expected: "",
    },
    {
        now: "2026-01-15T12:00+02:00",
        date: "2026-01-14T12:00+02:00",
        expected: "",
    },
]) {
    test(`${date} seen at ${now} is "${expected}"`, async ({ page }) => {
        await page.route("**/dates-test", (route) =>
            route.fulfill({
                contentType: "text/html",
                body: "<!doctype html>",
            }),
        );
        await page.goto("/dates-test");

        await page.clock.setFixedTime(now);

        const text = await page.evaluate(async (date) => {
            const { LANGUAGE } = await import("/src/i18n/language.ts");
            const { humanDayText } = await import("/src/shared/dates.ts");
            LANGUAGE.value = "fi";

            return humanDayText(new Date(date));
        }, date);

        expect(text).toBe(expected);
    });
}
