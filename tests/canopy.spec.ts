import { test, expect } from "@playwright/test";
import {
    getCanopyDrift,
    getCanopyReach,
    getCanopyWindAtHeight,
} from "../src/map/canopy.ts";

test("canopy descent integrates changing wind through opening and ground", () => {
    const winds = [
        { height: 1500, speed: 0, direction: null },
        { height: 800, speed: 2, direction: 0 },
        { height: 110, speed: 4, direction: 90 },
        { height: 0, speed: 6, direction: 90 },
    ];
    const path = getCanopyDrift(winds, 1150);
    expect(path[0]).toEqual({ height: 1150, east: 0, north: 0 });
    // Integrate each linear vector section at 5 m/s, including the partial
    // 1500–800 m section above the opening (1 m/s at 1150 m).
    const ground = path.at(-1);
    expect(ground.height).toBe(0);
    expect(ground.north).toBeCloseTo(-(350 * 1.5 + 690 * 1) / 5, 8);
    expect(ground.east).toBeCloseTo(-(690 * 2 + 110 * 5) / 5, 8);
    const intermediate = path.find((point) => point.height === 800);
    expect(intermediate.east).toBeCloseTo(0, 8);
    expect(path.find((point) => point.height === 110)).toBeDefined();
    expect(
        path.every(
            (point, index) => !index || point.height < path[index - 1].height,
        ),
    ).toBe(true);
});

test("calm canopy winds need no bearing", () => {
    const path = getCanopyDrift(
        [800, 110, 0].map((height) => ({ height, speed: 0, direction: null })),
        800,
    );
    expect(path.at(-1)).toEqual({ height: 0, east: 0, north: 0 });
});

test("missing canopy wind or ground prevents a predicted landing", () => {
    const winds = [800, 110, 0].map((height) => ({
        height,
        speed: 5,
        direction: 0,
    }));
    expect(getCanopyDrift(winds.slice(0, -1), 800)).toBeNull();
    expect(getCanopyDrift(winds, 900).at(-1).north).toBeCloseTo(-900);
    for (const height of [800, 110, 0]) {
        expect(
            getCanopyDrift(
                winds.map((wind) =>
                    wind.height === height ? { ...wind, speed: null } : wind,
                ),
                800,
            ),
        ).toBeNull();
    }
});

test("canopy winds interpolate components across north and opposing bearings", () => {
    const acrossNorth = [
        { height: 100, speed: 10, direction: 350 },
        { height: 0, speed: 10, direction: 10 },
    ];
    const middle = getCanopyWindAtHeight(acrossNorth, 50);
    expect(middle.east).toBeCloseTo(0, 10);
    expect(middle.north).toBeCloseTo(-10 * Math.cos(Math.PI / 18), 10);
    const opposing = [
        { height: 100, speed: 10, direction: 0 },
        { height: 0, speed: 10, direction: 180 },
    ];
    expect(getCanopyWindAtHeight(opposing, 50).north).toBeCloseTo(0, 10);
    expect(getCanopyWindAtHeight(opposing, 25).north).toBeCloseTo(5, 10);
    expect(getCanopyWindAtHeight(opposing, 100).north).toBe(-10);
    expect(getCanopyWindAtHeight(opposing, 200).north).toBe(-10);
});

test("missing bracketing data cannot be hidden by a closer valid reading", () => {
    const winds = [
        { height: 1500, speed: null, direction: 0 },
        { height: 800, speed: 5, direction: 0 },
        { height: 0, speed: 2, direction: 0 },
    ];
    expect(getCanopyDrift(winds, 850)).toBeNull();
    expect(getCanopyDrift(winds, 800)).not.toBeNull();
    expect(getCanopyDrift([...winds].reverse(), 800)).toBeNull();
});

test("configured canopy descent rate scales the whole wind drift path", () => {
    const winds = [
        { height: 800, speed: 10, direction: 270 },
        { height: 110, speed: 4, direction: 180 },
        { height: 0, speed: 2, direction: 90 },
    ];
    const original = getCanopyDrift(winds, 800);
    const slower = getCanopyDrift(winds, 800, 2.5);
    slower.forEach((point, index) => {
        expect(point.height).toBe(original[index].height);
        expect(point.east).toBeCloseTo(original[index].east * 2, 8);
        expect(point.north).toBeCloseTo(original[index].north * 2, 8);
    });
    for (const rate of [0, -1, NaN, Infinity]) {
        expect(getCanopyDrift(winds, 800, rate)).toBeNull();
    }
});

test("canopy reach separates still-air glide range from wind drift", () => {
    const calm = [800, 0].map((height) => ({
        height,
        speed: 0,
        direction: null,
    }));
    const still = getCanopyReach(calm, 800, 3, 5);
    expect(still.radius).toBe(1500);
    expect(Math.hypot(still.east, still.north)).toBe(0);
    const winds = calm.map((wind) => ({ ...wind, speed: 5, direction: 270 }));
    const reach = getCanopyReach(winds, 800, 3, 5);
    expect(reach.radius).toBe(1500);
    expect(reach.east).toBeCloseTo(-500, 8);
    expect(reach.north).toBeCloseTo(0, 8);
    expect(getCanopyReach(winds, 800, 4, 5).radius).toBe(2000);
    const slower = getCanopyReach(winds, 800, 3, 4);
    expect(slower.radius).toBe(1500);
    expect(slower.east).toBeCloseTo(-625, 8);
    expect(getCanopyReach(winds, 1200, 3, 5).radius).toBe(2700);
    expect(getCanopyReach(winds, 1200, 3, 5).east).toBeCloseTo(-900, 8);
    for (const ratio of [0, -1, NaN, Infinity]) {
        expect(getCanopyReach(winds, 800, ratio, 5)).toBeNull();
    }
    expect(getCanopyReach(winds, 0, 3, 5)).toBeNull();
    expect(getCanopyReach(winds, 800, 3, 0)).toBeNull();
    expect(getCanopyReach(winds.slice(0, -1), 800, 3, 5)).toBeNull();
    expect(
        getCanopyReach([{ ...winds[0], speed: null }, winds[1]], 800, 3, 5),
    ).toBeNull();
});

test("canopy reach uses integrated vectors when wind changes direction with altitude", () => {
    const winds = [
        { height: 800, speed: 10, direction: 270 },
        { height: 400, speed: 10, direction: 0 },
        { height: 0, speed: 10, direction: 90 },
    ];
    const reach = getCanopyReach(winds, 800, 3, 4);
    expect(reach.east).toBeCloseTo(-468.75, 8);
    expect(reach.north).toBeCloseTo(718.75, 8);
    expect(reach.radius).toBe(1500);
});

test("pattern entry reserves 300 m and ignores wind below its interpolation levels", () => {
    const winds = [
        { height: 800, speed: 5, direction: 270 },
        { height: 110, speed: 5, direction: 270 },
        { height: 0, speed: null, direction: null },
    ];
    const path = getCanopyDrift(winds, 800, 5, 300);
    expect(path.at(-1).height).toBe(300);
    expect(path.at(-1).east).toBeCloseTo(500, 8);
    expect(path.every((point) => point.height >= 300)).toBe(true);
    expect(getCanopyReach(winds, 800, 3, 5).radius).toBe(1500);
    for (const height of [300, 299, 0]) {
        expect(getCanopyReach(winds, height, 3, 5)).toBeNull();
    }
    for (const target of [800, 900, -1, NaN, Infinity]) {
        expect(getCanopyDrift(winds, 800, 5, target)).toBeNull();
    }
});
