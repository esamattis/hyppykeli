import { test, expect } from "@playwright/test";

test("ground wind fallbacks preserve freshness, source priority, and automatic placement", async ({
    page,
}) => {
    await page.route("**/wind-test", (route) =>
        route.fulfill({ contentType: "text/html", body: "<!doctype html>" }),
    );
    await page.goto("/wind-test");
    const results = await page.evaluate(async () => {
        const { QUERY_PARAMS } = await import("/src/state/query.ts");
        const { LIVE_OBSERVATIONS, LIVE_METARS, OPEN_METEO_CURRENT } =
            await import("/src/weather/state.ts");
        const { parseMetarMessages } =
            await import("/src/weather/metarMessages.ts");
        const { getMapWindData } = await import("/src/map/windData.ts");
        const { createJumpRunCalculator } = await import("/src/map/jumpRun.ts");
        const { startForAutomaticRun } =
            await import("/src/map/automaticPlacement.ts");
        const now = Date.now();
        QUERY_PARAMS.value = {
            elevation: "153.0096",
            MANUAL_upper_winds: [7000, 5500, 4200, 3000, 1500, 800, 110]
                .map((height) => `10,0,${height}`)
                .join(";"),
        };
        const metar = parseMetarMessages([
            "METAR EFLA 081200Z 18010KT 9999 SCT030 10/05 Q1013",
        ])[0];
        metar.time = new Date(now - 30 * 60_000);
        LIVE_METARS.value = [metar];
        const reading = { time: new Date(now), speed: 4, direction: 90 };
        const station = { ...reading, source: "fmi" as const };
        const model = { ...reading, source: "openmeteo" as const };
        LIVE_OBSERVATIONS.value = [station];
        OPEN_METEO_CURRENT.value = model;
        const read = () => {
            const data = getMapWindData(now);
            const settings = {
                direction: 0,
                speedKmh: 157,
                exitHeight: 4000,
                separationSeconds: 5,
                wingsuitGlideRatio: 1.6,
                wingsuitDescentRateMps: 80 / 3.6,
                canopyGlideRatio: 3,
                canopyDescentRateMps: 5,
            };
            const calculation = createJumpRunCalculator()(
                data.freefallWinds,
                settings,
            );
            return {
                source: data.ground?.source ?? null,
                speed: data.ground?.speed ?? null,
                endpoint: data.canopyWinds.at(-1).speed,
                placed: !!startForAutomaticRun(
                    { lat: 61.146406, lng: 25.693366 },
                    settings,
                    [{ speedKmh: 180, openingHeight: 800 }],
                    calculation,
                    data.canopyWinds,
                ),
            };
        };
        const results = [read()];
        LIVE_OBSERVATIONS.value = [
            { ...station, time: new Date(now - 2 * 3600_000) },
        ];
        results.push(read());
        LIVE_METARS.value = [
            { ...metar, wind: { ...metar.wind, direction: "VRB" } },
        ];
        results.push(read());
        LIVE_METARS.value = [{ ...metar, time: new Date(now - 2 * 3600_000) }];
        results.push(read());
        // Invalid newer observations must not hide a valid older station reading.
        LIVE_OBSERVATIONS.value = [
            { ...station, speed: NaN },
            { ...station, time: new Date(now - 60_000) },
        ];
        results.push(read());
        LIVE_OBSERVATIONS.value = [
            { ...station, speed: 0, direction: undefined },
        ];
        results.push(read());
        LIVE_OBSERVATIONS.value = [];
        OPEN_METEO_CURRENT.value = {
            ...model,
            time: new Date(now - 2 * 3600_000),
        };
        results.push(read());
        OPEN_METEO_CURRENT.value = {
            ...model,
            time: new Date(now + 2 * 3600_000),
        };
        results.push(read());
        // If the lowest valid wind is above 300 m, pattern entry also needs
        // the missing ground reading to interpolate that final layer.
        QUERY_PARAMS.value = {
            ...QUERY_PARAMS.value,
            MANUAL_upper_winds: QUERY_PARAMS.value.MANUAL_upper_winds.replace(
                "10,0,110",
                "10,0,0",
            ),
        };
        results.push(read());
        return results;
    });
    expect(results.map(({ source }) => source)).toEqual([
        "fmi",
        "metar",
        "openmeteo",
        "openmeteo",
        "fmi",
        "fmi",
        null,
        null,
        null,
    ]);
    expect(results[1].speed).toBeCloseTo(10 * 0.514444, 4);
    for (const result of results.slice(0, 6)) {
        expect(result.placed).toBe(true);
        expect(result.endpoint).toBe(result.speed);
    }
    expect(results[5].speed).toBe(0);
    for (const result of results.slice(6, 8)) {
        // A valid 110 m level brackets 300 m, so ground wind is unused.
        expect(result.placed).toBe(true);
        expect(result.endpoint).toBeNull();
    }
    expect(results[8].placed).toBe(false);
    expect(results[8].endpoint).toBeNull();
});

test("upper winds are interpolated between forecast hours in ten-minute steps", async ({
    page,
}) => {
    await page.route("**/wind-test", (route) =>
        route.fulfill({ contentType: "text/html", body: "<!doctype html>" }),
    );
    await page.goto("/wind-test");
    const result = await page.evaluate(async () => {
        const { QUERY_PARAMS } = await import("/src/state/query.ts");
        const { OM_DATA } = await import("/src/weather/state.ts");
        const { getMapWindData } = await import("/src/map/windData.ts");
        QUERY_PARAMS.value = { elevation: "100" };
        const hourly: any = {
            time: ["2026-06-01T12:00", "2026-06-01T13:00"],
        };
        for (const [level, height] of Object.entries({
            400: 7100,
            500: 5600,
            600: 4300,
            700: 3100,
            850: 1600,
            925: 900,
            1000: 210,
        })) {
            // Heights rise by 60 m, and the wind turns from 350° to 10°.
            hourly[`geopotential_height_${level}hPa`] = [height, height + 60];
            hourly[`windspeed_${level}hPa`] = [10, 10];
            hourly[`winddirection_${level}hPa`] = [350, 10];
        }
        hourly.windspeed_700hPa = [10, null];
        const forecast: any = { utc_offset_seconds: 0, elevation: 0, hourly };
        OM_DATA.value = forecast;
        const read = (time: string) => {
            const { freefallWinds, upperWindInputs } = getMapWindData(
                Date.parse(`2026-06-01T${time}Z`),
            );
            const pick = ({ height, speed, direction }) => ({
                height,
                speed,
                direction,
            });
            return {
                level: freefallWinds[2] && pick(freefallWinds[2]),
                partial: freefallWinds[3] && pick(freefallWinds[3]),
                input: pick(upperWindInputs[2]),
            };
        };
        return {
            start: read("12:00:00"),
            withinStep: read("12:09:59"),
            half: read("12:30:00"),
            sameStep: read("12:39:59"),
            lastHour: read("13:30:00"),
            outside: read("14:00:00"),
        };
    });
    const start = { height: 4200, speed: 10, direction: 350 };
    expect(result.start.level).toEqual(start);
    expect(result.withinStep.level).toEqual(start);
    // Vectors either side of north average to north, a little weaker.
    const half = { height: 4230, speed: 9.85, direction: 0 };
    expect(result.half.level).toEqual(half);
    expect(result.half.input).toEqual({
        height: "4230",
        speed: "9.85",
        direction: "0",
    });
    expect(result.sameStep).toEqual(result.half);
    // A value missing from the next hour keeps the current one.
    expect(result.half.partial).toEqual({
        height: 3030,
        speed: 10,
        direction: 350,
    });
    // The last hour has nothing to interpolate towards.
    expect(result.lastHour.level).toEqual({
        height: 4260,
        speed: 10,
        direction: 10,
    });
    expect(result.outside.level?.speed ?? null).toBeNull();
});
