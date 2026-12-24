import { Canopy } from "#app/landing/artwork/Canopy.tsx";
import { Hills, Spruce, Windsock } from "#app/landing/artwork/Ground.tsx";
import { Scene } from "#app/landing/artwork/Scene.tsx";
import { Sun, SunReflection } from "#app/landing/artwork/Sun.tsx";

/**
 * The end of the jump: canopies above a landing field by a lake. In the dark
 * theme the sun sets between the hills. By day it is too high to be seen here.
 */
export function LandingScene() {
    return (
        <>
            <Scene layout="phone">
                <Sun class="hidden dark:block" x={155} y={254} scale={0.42} />
                <PhoneGround />

                <Canopy
                    colors={["red", "red", "yellow"]}
                    x={240}
                    y={190}
                    scale={0.8}
                    rotate={-5}
                />

                <Canopy
                    colors={["shell", "yellow"]}
                    x={90}
                    y={206}
                    scale={0.48}
                    rotate={7}
                />
            </Scene>
            <Scene layout="desktop">
                <Sun class="hidden dark:block" x={675} y={374} scale={0.8} />
                <DesktopGround />

                <Canopy
                    colors={["red", "red", "yellow"]}
                    x={820}
                    y={270}
                    scale={1.1}
                    rotate={-5}
                />

                <Canopy
                    colors={["shell", "yellow"]}
                    x={560}
                    y={300}
                    scale={0.7}
                    rotate={7}
                />
            </Scene>
        </>
    );
}

/** Horizontal extents reach past the edges of the widest screen they suit. */
const PHONE = { start: -300, end: 700, bottom: 321 };
const DESKTOP = { start: -1500, end: 3500, bottom: 481 };

/** Position and scale of the spruces, the farthest first. */
const PHONE_SPRUCES = [
    [-90, 296, 0.5],
    [-125, 304, 0.72],
    [36, 292, 0.4],
    [12, 300, 0.62],
    [352, 291, 0.44],
    [380, 299, 0.68],
    [470, 298, 0.5],
    [505, 304, 0.74],
] as const;

const DESKTOP_SPRUCES = [
    [-640, 440, 0.8],
    [-590, 452, 1.1],
    [-250, 440, 0.7],
    [-205, 452, 1],
    [128, 436, 0.75],
    [218, 438, 0.65],
    [172, 450, 1.1],
    [355, 440, 0.55],
    [318, 448, 0.8],
    [1105, 436, 0.6],
    [1240, 438, 0.75],
    [1148, 448, 0.9],
    [1290, 454, 1.15],
    [1650, 438, 0.7],
    [1695, 452, 1.05],
    [2060, 440, 0.8],
    [2110, 452, 1.1],
] as const;

function PhoneGround() {
    return (
        <>
            <Hills
                {...PHONE}
                class="fill-art-forest-far"
                y={250}
                height={34}
                width={130}
            />
            <Hills
                {...PHONE}
                class="fill-art-forest-middle"
                y={260}
                height={18}
                width={90}
            />
            <Lake {...PHONE} y={266} />
            <SunReflection
                class="hidden dark:block"
                x={155}
                y={266}
                scale={0.42}
            />
            <Hills
                {...PHONE}
                class="fill-art-field"
                y={292}
                height={12}
                width={250}
            />
            <Windsock x={200} y={302} scale={0.38} />
            {PHONE_SPRUCES.map(([x, y, scale]) => (
                <Spruce key={x} x={x} y={y} scale={scale} />
            ))}
        </>
    );
}

function DesktopGround() {
    return (
        <>
            <Hills
                {...DESKTOP}
                class="fill-art-forest-far"
                y={364}
                height={64}
                width={290}
            />
            <Hills
                {...DESKTOP}
                class="fill-art-forest-middle"
                y={382}
                height={30}
                width={190}
            />
            <Lake {...DESKTOP} y={390} />
            <SunReflection
                class="hidden dark:block"
                x={675}
                y={390}
                scale={0.8}
            />
            <Hills
                {...DESKTOP}
                class="fill-art-field"
                y={434}
                height={22}
                width={520}
            />
            <Windsock x={960} y={448} scale={0.7} />
            {DESKTOP_SPRUCES.map(([x, y, scale]) => (
                <Spruce key={x} x={x} y={y} scale={scale} />
            ))}
        </>
    );
}

function Lake({
    start,
    end,
    y,
    bottom,
}: {
    start: number;
    end: number;
    y: number;
    bottom: number;
}) {
    return (
        <>
            <rect
                class="fill-art-lake"
                x={start}
                y={y}
                width={end - start}
                height={bottom - y}
            />
            <path
                class="stroke-art-cloud stroke-2 opacity-70"
                stroke-linecap="round"
                stroke-dasharray="70 160 30 240"
                d={`M${start} ${y + 8}H${end}M${start + 110} ${y + 16}H${end}`}
            />
        </>
    );
}
