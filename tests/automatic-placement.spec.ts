import { test, expect } from "@playwright/test";
import { startForAutomaticRun } from "../src/map/automaticPlacement.ts";
import { getCanopyDrift, getCanopyReach } from "../src/map/canopy.ts";
import {
    createJumpRunCalculator,
    landingTargetForRun,
} from "../src/map/jumpRun.ts";
import { driftCoordinates, jumpRunCoordinates } from "../src/map/freefall.ts";

const target = { lat: 62.4, lng: 25.6 };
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
const jumper = { speedKmh: 180, openingHeight: 800 };
const profile = (direction = 0, speed = 10) =>
    [4200, 3000, 1500, 800, 110, 0].map((height) => ({
        height,
        direction,
        speed,
    }));

test("automatic placement and landing predictions use the configured canopy descent rate", () => {
    const winds = profile();
    const calculation = createJumpRunCalculator()(winds, settings);
    const normalStart = startForAutomaticRun(
        target,
        settings,
        [jumper],
        calculation,
        winds,
    );
    const slower = { ...settings, canopyDescentRateMps: 2.5 };
    const slowerStart = startForAutomaticRun(
        target,
        slower,
        [jumper],
        calculation,
        winds,
    );
    const normalLanding = landingTargetForRun(
        normalStart,
        settings,
        [jumper],
        calculation,
        winds,
    );
    const slowerLanding = landingTargetForRun(
        slowerStart,
        slower,
        [jumper],
        calculation,
        winds,
    );
    expect(slowerStart.lat).toBeGreaterThan(normalStart.lat);
    expect(normalLanding.lat).toBeCloseTo(target.lat, 5);
    expect(slowerLanding.lat).toBeCloseTo(target.lat, 5);
    expect(
        landingTargetForRun(normalStart, slower, [jumper], calculation, winds)
            .lat,
    ).toBeLessThan(normalLanding.lat);
});

function place(winds, group = [jumper], options = settings) {
    const calculation = createJumpRunCalculator()(winds.slice(0, 4), options);
    const start = startForAutomaticRun(
        target,
        options,
        group,
        calculation,
        winds,
    );
    const openings =
        start &&
        group.map((member, index) => {
            const [lat, lng] = jumpRunCoordinates(
                start,
                options,
                index,
                calculation.velocity.ground,
            );
            const [endLat, endLng] = driftCoordinates(
                { lat, lng },
                calculation.drift(member).at(-1),
            );
            return {
                east:
                    (((endLng - target.lng) * Math.PI) / 180) *
                    6371000 *
                    Math.cos((target.lat * Math.PI) / 180),
                north: (((endLat - target.lat) * Math.PI) / 180) * 6371000,
            };
        });
    return { start, openings };
}

test("automatic placement checks every opening, including an interior jumper with different drift", () => {
    const winds = profile();
    const group = [
        jumper,
        { speedKmh: 60, openingHeight: 800 },
        jumper,
        { speedKmh: 240, openingHeight: 1500 },
    ];
    for (const direction of [0, 90, 180, 270]) {
        const { start, openings } = place(winds, group, {
            ...settings,
            direction,
        });
        expect(start).not.toBeNull();
        for (const opening of openings) {
            expect(opening.north).toBeGreaterThanOrEqual(50);
        }
    }
});

test("the furthest downwind opening controls the offset for a long group", () => {
    // 5 m/s is a third of the canopy airspeed, where the rule applies fully.
    const { openings } = place(
        profile(0, 5),
        Array.from({ length: 7 }, () => jumper),
    );
    expect(Math.min(...openings.map((opening) => opening.north))).toBeCloseTo(
        55,
        0,
    );
});

test("placement changes gradually as a light wind rises or turns", () => {
    const group = Array.from({ length: 8 }, () => jumper);
    const middle = (speed, direction = 0) => {
        // Only the winds under canopy change, so that the run keeps its length.
        const winds = profile(0, 5).map((wind) =>
            wind.height <= 800 ? { ...wind, speed, direction } : wind,
        );
        const { openings } = place(winds, group);
        return (openings[0].north + openings.at(-1).north) / 2;
    };
    expect(middle(0)).toBeCloseTo(0, 0);
    // The openings stay centred on the wind drift of 100 s under canopy.
    expect(middle(0.5)).toBeCloseTo(50, 0);
    expect(middle(0.5, 180)).toBeCloseTo(-50, 0);
    const speeds = Array.from({ length: 101 }, (_, index) => index / 10);
    for (const speed of speeds.slice(1)) {
        expect(Math.abs(middle(speed) - middle(speed - 0.1))).toBeLessThan(50);
    }
});

/** Metres from each opening to the edge of its canopy reach; negative inside. */
function outsideReach(winds, openings, group) {
    return openings.map((opening, index) => {
        const reach = getCanopyReach(winds, group[index].openingHeight, 3, 5);
        const distance = Math.hypot(
            opening.east - reach.east,
            opening.north - reach.north,
        );
        return distance - reach.radius;
    });
}

test("a long run stays within canopy reach before being fully upwind", () => {
    const winds = profile(0, 5);
    const group = Array.from({ length: 12 }, () => jumper);
    for (const direction of [0, 45, 180]) {
        const { openings } = place(winds, group, { ...settings, direction });
        expect(
            Math.max(...outsideReach(winds, openings, group)),
        ).toBeLessThanOrEqual(0.5);
    }
    // Along the wind the run does not fit both rules.
    const { openings } = place(winds, group);
    const nearest = Math.min(...openings.map((opening) => opening.north));
    expect(nearest).toBeLessThan(50);
});

test("mixed opening heights each stay within their own canopy reach", () => {
    const winds = profile(0, 5);
    const group = Array.from({ length: 13 }, (_, index) =>
        index % 3 ? jumper : { speedKmh: 240, openingHeight: 1500 },
    );
    const { openings } = place(winds, group);
    expect(
        Math.max(...outsideReach(winds, openings, group)),
    ).toBeLessThanOrEqual(0.5);
});

test("a run longer than the reach is as little outside as possible at both ends", () => {
    const winds = profile(0, 5);
    const group = Array.from({ length: 24 }, () => jumper);
    const { start, openings } = place(winds, group);
    expect(start).not.toBeNull();
    const outside = outsideReach(winds, openings, group);
    expect(outside[0]).toBeGreaterThan(0);
    expect(outside[0]).toBeCloseTo(outside.at(-1), 0);
});

test("a long crosswind run that gives up upwind distance is still placed", () => {
    // Bearings turn by more than the projection margin along a 5 km run.
    const winds = profile(315, 10);
    const group = Array.from({ length: 24 }, () => jumper);
    const { start } = place(winds, group, { ...settings, direction: 90 });
    expect(start).not.toBeNull();
});

test("curvature along a long run within reach only uses up some of the buffer", () => {
    const winds = profile(315, 5);
    const group = Array.from({ length: 24 }, () => ({
        ...jumper,
        openingHeight: 1500,
    }));
    const { start } = place(winds, group, { ...settings, direction: 90 });
    expect(start).not.toBeNull();
});

test("a barely noticeable wind does not move a mixed group limited by reach", () => {
    const group = Array.from({ length: 12 }, (_, index) =>
        index ? { ...jumper, openingHeight: 1500 } : jumper,
    );
    const options = { ...settings, direction: 45, canopyGlideRatio: 2 };
    const calm = place(profile(0, 0), group, options).openings[0];
    for (const direction of [20, 70, 200]) {
        const winds = profile(direction, 0.001);
        const opening = place(winds, group, options).openings[0];
        expect(
            Math.hypot(opening.east - calm.east, opening.north - calm.north),
        ).toBeLessThan(1);
    }
});

test("canopy drift integrates interpolated winds by descent time, including higher openings", () => {
    const winds = profile(0, 0);
    winds.find((wind) => wind.height === 800).speed = 2;
    winds.find((wind) => wind.height === 110).speed = 4;
    winds.find((wind) => wind.height === 0).speed = 6;
    const low = place(winds).openings[0];
    // Descend from 800 to 300 m at 5 m/s, interpolating the 800/110 m winds.
    expect(low.north).toBeCloseTo((500 * (2 + 500 / 690)) / 5, 1);
    const high = place(winds, [{ ...jumper, openingHeight: 1500 }]).openings[0];
    expect(high.north - low.north).toBeCloseTo((700 * 1) / 5, 1);
});

test("changing lower winds constrain openings by accumulated canopy drift", () => {
    const winds = profile();
    winds.find((wind) => wind.height === 110).direction = 90;
    winds.find((wind) => wind.height === 0).direction = 90;
    const drift = getCanopyDrift(winds, 800, 5, 300).at(-1);
    const length = Math.hypot(drift.east, drift.north);
    const { openings } = place(
        winds,
        Array.from({ length: 6 }, () => jumper),
    );
    for (const opening of openings) {
        const upwind =
            -(opening.east * drift.east + opening.north * drift.north) / length;
        expect(upwind).toBeGreaterThanOrEqual(50);
    }
});

test("opposing lower winds are integrated instead of rejecting placement", () => {
    const winds = profile();
    winds.at(-1).direction = 180;
    const drift = getCanopyDrift(winds, 800, 5, 300).at(-1);
    const { start, openings } = place(winds);
    expect(start).not.toBeNull();
    expect(openings[0].north).toBeCloseTo(-drift.north, 1);
});

test("higher opening layers can reverse the accumulated canopy drift", () => {
    const winds = profile();
    winds.find((wind) => wind.height === 1500).direction = 180;
    winds.find((wind) => wind.height === 1500).speed = 100;
    expect(place(winds).openings[0].north).toBeGreaterThan(50);
    expect(
        place(winds, [{ ...jumper, openingHeight: 1500 }]).openings[0].north,
    ).toBeLessThan(-50);
});

test("Utti wind reversal keeps automatic placement near the landing target", () => {
    const target = { lat: 60.89755354967867, lng: 26.926031112670902 };
    const options = { ...settings, direction: 323.5014355348678 };
    const winds = [
        [26.44, 256, 7057.1628],
        [17.87, 261, 5440.6728],
        [18.01, 266, 4065.6728],
        [11.08, 255, 2870.6728],
        [5.32, 270, 1332.6728],
        [3.37, 264, 649.6728],
        [1.2, 222, 13.6728],
        [1.1, 123, 0],
    ].map(([speed, direction, height]) => ({ speed, direction, height }));
    const group = Array.from({ length: 8 }, () => jumper);
    const calculation = createJumpRunCalculator()(winds.slice(0, -1), options);
    const start = startForAutomaticRun(
        target,
        options,
        group,
        calculation,
        winds,
    );
    expect(start).not.toBeNull();
    const landing = landingTargetForRun(
        start,
        options,
        group,
        calculation,
        winds,
    );
    const distance = (a, b) =>
        Math.hypot(
            (((a.lat - b.lat) * Math.PI) / 180) * 6371000,
            (((a.lng - b.lng) * Math.PI) / 180) *
                6371000 *
                Math.cos((target.lat * Math.PI) / 180),
        );
    // Reserving 300 m shortens drift; the 50 m upwind buffer then constrains
    // the last opening and shifts the preferred midpoint slightly.
    expect(distance(landing, target)).toBeLessThan(11);
    expect(
        distance(start, { lat: 60.8901676724241, lng: 26.91353551188604 }),
    ).toBeLessThan(210);
});

test("calm lower winds do not require a bearing or force an upwind offset", () => {
    const winds = profile(0, 0);
    winds.at(-1).direction = null;
    winds.at(-2).direction = null;
    const { openings } = place(winds);
    expect(Math.hypot(openings[0].east, openings[0].north)).toBeLessThan(0.1);
});

for (const height of [800, 110, 0]) {
    test(`missing or invalid wind at ${height} m prevents placement`, () => {
        for (const change of [
            { speed: null },
            { direction: null },
            { speed: -1 },
            { speed: NaN },
        ]) {
            // Ground data matters when it brackets 300 m with the 800 m level.
            const winds = profile().filter(
                (wind) => height !== 0 || wind.height !== 110,
            );
            Object.assign(
                winds.find((wind) => wind.height === height),
                change,
            );
            expect(place(winds).start).toBeNull();
        }
    });
}

test("a missing individual freefall path cannot silently produce a placement", () => {
    expect(
        place(profile(), [jumper, { ...jumper, openingHeight: 4500 }]).start,
    ).toBeNull();
});
