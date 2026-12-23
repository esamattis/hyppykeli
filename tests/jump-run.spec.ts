import { test, expect } from "@playwright/test";
import { getFreefallDrift, getWindAtHeight } from "../src/map/freefall.ts";
import {
    interpolateWind,
    toWindReading,
    toWindVector,
} from "../src/map/windVector.ts";
import {
    createJumpRunCalculator,
    startForOpeningTarget,
    openingTargetForRun,
} from "../src/map/jumpRun.ts";

const winds = [4200, 3000, 1500, 800].map((height) => ({
    height,
    speed: 10,
    direction: 0,
}));
const settings = {
    direction: 90,
    speedKmh: 157,
    exitHeight: 4000,
    separationSeconds: 5,
    wingsuitGlideRatio: 1.6,
    wingsuitDescentRateMps: 80 / 3.6,
    canopyGlideRatio: 3,
    canopyDescentRateMps: 5,
};
const jumper = { speedKmh: 180, openingHeight: 800 };

test("shared jumper paths stay correct when the profile, aircraft, or winds change", () => {
    const calculate = createJumpRunCalculator();
    const initial = calculate(winds, settings);
    const path = initial.drift(jumper);
    expect(initial.drift({ ...jumper })).toBe(path);
    expect(
        calculate(structuredClone(winds), {
            ...settings,
            separationSeconds: 10,
            wingsuitGlideRatio: 1.6,
            wingsuitDescentRateMps: 80 / 3.6,
            canopyGlideRatio: 3,
            canopyDescentRateMps: 5,
        }).drift(jumper),
    ).toBe(path);
    const fastJumper = { ...jumper, speedKmh: 240 };
    expect(initial.drift(fastJumper)).toEqual(
        getFreefallDrift(
            winds,
            settings.exitHeight,
            fastJumper.speedKmh,
            fastJumper.openingHeight,
            initial.velocity.air,
        ),
    );
    expect(initial.drift(fastJumper)).not.toEqual(path);
    for (const changes of [
        { direction: 180 },
        { speedKmh: 180 },
        { exitHeight: 3500 },
    ]) {
        const next = { ...settings, ...changes };
        const result = calculate(winds, next);
        expect(result.drift(jumper)).toEqual(
            getFreefallDrift(
                winds,
                next.exitHeight,
                jumper.speedKmh,
                jumper.openingHeight,
                result.velocity.air,
            ),
        );
        expect(result.drift(jumper)).not.toEqual(path);
    }
    const changedWinds = winds.map((wind) => ({ ...wind, speed: 20 }));
    const result = calculate(changedWinds, settings);
    expect(result.drift(jumper)).toEqual(
        getFreefallDrift(
            changedWinds,
            settings.exitHeight,
            jumper.speedKmh,
            jumper.openingHeight,
            result.velocity.air,
        ),
    );
    expect(result.drift(jumper)).not.toEqual(path);
});

test("placing and rotating a mixed group preserves its middle opening", () => {
    const calculate = createJumpRunCalculator();
    const target = { lat: 62.4, lng: 25.6 };
    const group = [
        jumper,
        { speedKmh: 240, openingHeight: 1200 },
        { speedKmh: 80, openingHeight: 1500 },
        jumper,
    ];
    for (const direction of [0, 45, 90, 180, 270]) {
        const next = { ...settings, direction };
        const calculation = calculate(winds, next);
        const start = startForOpeningTarget(target, next, group, calculation);
        const opening = openingTargetForRun(start, next, group, calculation);
        expect(opening.lat).toBeCloseTo(target.lat, 5);
        expect(opening.lng).toBeCloseTo(target.lng, 5);
    }
});

test("irregular wind levels preserve the aircraft-exit trajectory and reject incomplete descent data", () => {
    const calculate = createJumpRunCalculator();
    const baseline = calculate(winds, settings).drift(jumper).at(-1);
    const irregular = [4380.5, 3150.25, 970.75, 120].map((height) => ({
        height,
        speed: 10,
        direction: 0,
    }));
    const actual = calculate(irregular, settings).drift(jumper).at(-1);
    expect(actual.height).toBe(800);
    expect(actual.east).toBeCloseTo(baseline.east, 6);
    expect(actual.north).toBeCloseTo(baseline.north, 6);
    const missing = irregular.map((wind, index) =>
        index === 2 ? { ...wind, speed: null } : wind,
    );
    expect(calculate(missing, settings).drift(jumper)).toBeNull();
    for (const heights of [
        [4380, NaN, 900],
        [4380, 900, 900],
        [4380, 900, 1500],
    ]) {
        expect(
            getFreefallDrift(
                heights.map((height) => ({ height, speed: 10, direction: 0 })),
            ),
        ).toBeNull();
    }
    const unusedMissing = [
        ...winds,
        { height: 110, speed: null, direction: null },
    ];
    expect(calculate(unusedMissing, settings).drift(jumper).at(-1)).toEqual(
        baseline,
    );
});

test("winds are interpolated between levels and held constant outside them", () => {
    const profile = [
        { height: 4000, speed: 20, direction: 270 },
        { height: 3000, speed: 8, direction: 90 },
        { height: 500, speed: 5, direction: 180 },
    ];
    for (const height of [9000, 4000]) {
        expect(getWindAtHeight(profile, height).east).toBeCloseTo(20);
    }
    // Opposing winds pass through calm: 20 and -8 m/s, a quarter of the way up.
    expect(getWindAtHeight(profile, 3250).east).toBeCloseTo(-1);
    expect(getWindAtHeight(profile, 3000).east).toBeCloseTo(-8);
    const between = getWindAtHeight(profile, 1750);
    expect(between.east).toBeCloseTo(-4);
    expect(between.north).toBeCloseTo(2.5);
    for (const height of [500, 0]) {
        expect(getWindAtHeight(profile, height).north).toBeCloseTo(5);
    }
    // A missing level is used up to the levels next to it, but not at them.
    const missing = [{ ...profile[0], speed: null }, ...profile.slice(1)];
    expect(getWindAtHeight(missing, 4000)).toBeNull();
    expect(getWindAtHeight(missing, 3001)).toBeNull();
    expect(getWindAtHeight(missing, 3000)).not.toBeNull();
    expect(getWindAtHeight(profile, NaN)).toBeNull();
    expect(getWindAtHeight([], 4000)).toBeNull();
});

test("wind interpolation turns the short way across north", () => {
    const profile = [
        { height: 100, speed: 10, direction: 350 },
        { height: 0, speed: 10, direction: 10 },
    ];
    const middle = getWindAtHeight(profile, 50);
    expect(middle.east).toBeCloseTo(0, 10);
    expect(middle.north).toBeCloseTo(-10 * Math.cos(Math.PI / 18), 10);
});

test("a calm level needs no bearing in freefall or for the aircraft", () => {
    const profile = [
        { height: 4000, speed: 0, direction: null },
        { height: 2000, speed: 10, direction: 270 },
        { height: 800, speed: 0, direction: null },
    ];
    // Mean winds of 5 m/s over 2000 m and 1200 m, descending at 50 m/s.
    const end = getFreefallDrift(profile).at(-1);
    expect(end.east).toBeCloseTo((5 * 3200) / 50, 8);
    const calculation = createJumpRunCalculator()(profile, settings);
    expect(calculation.velocity.ground.east).toBeCloseTo(157 / 3.6, 8);
    expect(calculation.drift(jumper)).not.toBeNull();
});

test("drift integrates linear wind sections exactly and supports a single wind level", () => {
    const profile = [
        { height: 2101, speed: 10, direction: 270 },
        { height: 999, speed: 20, direction: 90 },
    ];
    // Constant 10 m/s down to 2101 m, a mean of -5 m/s down to 999 m, then
    // constant -20 m/s, at 50 m/s.
    const end = getFreefallDrift(profile).at(-1);
    expect(end.east).toBeCloseTo((1899 * 10 - 1102 * 5 - 199 * 20) / 50, 8);
    expect(getFreefallDrift(profile.slice(0, 1)).at(-1).east).toBeCloseTo(
        640,
        8,
    );
    const calculation = createJumpRunCalculator()(
        profile.slice(0, 1),
        settings,
    );
    expect(calculation.drift(jumper).at(-1).height).toBe(800);
});

test("levels that cannot affect a descent may be missing", () => {
    const profile = [
        { height: 5500, speed: null, direction: null },
        { height: 4000, speed: 10, direction: 270 },
        { height: 1208.6728, speed: 10, direction: 270 },
        { height: 500, speed: null, direction: null },
    ];
    const opening = { ...jumper, openingHeight: 1208.6728 };
    const calculate = createJumpRunCalculator();
    expect(calculate(profile, settings).drift(opening)).not.toBeNull();
    expect(
        getFreefallDrift(profile, 4000, 180, 1208.6728).at(-1).east,
    ).toBeCloseTo(((4000 - 1208.6728) * 10) / 50, 8);
    // Just outside the levels, the missing ones are needed.
    expect(
        calculate(profile, settings).drift({ ...opening, openingHeight: 1200 }),
    ).toBeNull();
    expect(
        calculate(profile, { ...settings, exitHeight: 4010 }).velocity,
    ).toBeNull();
    expect(getFreefallDrift(profile, 4010, 180, 1300)).toBeNull();
});

test("opposing winds that cancel out read as calm", () => {
    const east = toWindVector({ speed: 10, direction: 90 });
    const west = toWindVector({ speed: 10, direction: 270 });
    expect(toWindReading(interpolateWind(east, west, 0.5))).toEqual({
        speed: 0,
        direction: null,
    });
});
