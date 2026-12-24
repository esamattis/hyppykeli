import type { ComponentChildren, ComponentProps } from "preact";
import { Canopy } from "#app/landing/artwork/Canopy.tsx";
import { Cloud } from "#app/landing/artwork/Cloud.tsx";
import { Skydiver } from "#app/landing/artwork/Skydiver.tsx";
import { WingsuitFromAbove } from "#app/landing/artwork/WingsuitFromAbove.tsx";
import { cn } from "#app/shared/cn.ts";

const EXIT_ALTITUDE = 4000;

/** An angle jump, loosely spread like in a photo taken beside the group. */
const ANGLE_GROUP: ComponentProps<typeof Skydiver>[] = [
    { pose: "angle", suit: "blue", rig: "red", x: 60, y: -38, rotate: -14 },
    { pose: "angle", suit: "yellow", x: 12, y: -26, rotate: -4 },
    { pose: "angle", suit: "red", x: 34, y: -4, rotate: 4 },
    { pose: "angle", suit: "blue", rig: "yellow", x: -68, y: -16, rotate: 8 },
    { pose: "angle", suit: "yellow", rig: "red", x: -28, y: 0, rotate: -6 },
    { pose: "angle", suit: "red", x: -38, y: 38, rotate: 10 },
    { pose: "angle", suit: "blue", rig: "red", x: 64, y: 36, rotate: 6 },
];

/** Freefall and canopy flight beside the card, on screens with room for them. */
export function DescentMargins() {
    return (
        <div class="absolute inset-0 hidden min-[1440px]:block">
            <Figure side="right" altitude={3050}>
                {ANGLE_GROUP.map((jumper) => (
                    <Skydiver key={jumper.x} {...jumper} scale={0.34} />
                ))}
            </Figure>
            <Figure side="left" altitude={2600}>
                <WingsuitFromAbove
                    suit="red"
                    trim="yellow"
                    x={0}
                    y={0}
                    rotate={140}
                    foreshorten={0.9}
                />
            </Figure>
            <Figure side="right" altitude={2150}>
                <Cloud x={0} y={40} scale={0.9} />
            </Figure>
            <Figure side="left" altitude={1550}>
                <Cloud x={0} y={40} scale={0.75} />
            </Figure>
            <Figure side="right" altitude={1200}>
                <Canopy
                    colors={["shell", "blue", "blue"]}
                    x={0}
                    y={40}
                    scale={0.85}
                />
            </Figure>
        </div>
    );
}

/** Position down the page, leaving room for the exit and the landing. */
function topAt(altitude: number) {
    const fallen = (EXIT_ALTITUDE - altitude) / EXIT_ALTITUDE;
    return `${4 + fallen * 86}%`;
}

/** Centered between the 960px wide card and the edge of the window. */
function Figure({
    side,
    altitude,
    children,
}: {
    side: "left" | "right";
    altitude: number;
    children: ComponentChildren;
}) {
    return (
        <svg
            class={cn(
                "absolute w-40 overflow-visible",
                side === "left"
                    ? "left-[calc(25%-15rem)] -translate-x-1/2"
                    : "right-[calc(25%-15rem)] translate-x-1/2",
            )}
            style={{ top: topAt(altitude) }}
            viewBox="-90 -90 180 180"
        >
            {children}
        </svg>
    );
}
