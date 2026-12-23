import type { ComponentChildren } from "preact";
import { Canopy } from "#app/landing/artwork/Canopy.tsx";
import { Cloud } from "#app/landing/artwork/Cloud.tsx";
import { Floating } from "#app/landing/artwork/Motion.tsx";
import { Skydiver } from "#app/landing/artwork/Skydiver.tsx";
import { WingsuitFlyer } from "#app/landing/artwork/WingsuitFlyer.tsx";
import { cn } from "#app/shared/cn.ts";

const EXIT_ALTITUDE = 4000;
const ALTITUDE_MARKS = [3000, 2000, 1000];

/** Freefall and canopy flight beside the card, on screens with room for them. */
export function DescentMargins() {
    return (
        <div class="absolute inset-0 hidden min-[1280px]:block">
            {ALTITUDE_MARKS.map((altitude) => (
                <AltitudeMark key={altitude} altitude={altitude} />
            ))}

            <Figure side="right" altitude={3050}>
                <Skydiver
                    pose="box"
                    suit="blue"
                    rig="red"
                    x={0}
                    y={0}
                    rotate={18}
                />
            </Figure>
            <Figure side="left" altitude={2600}>
                <WingsuitFlyer
                    suit="red"
                    trim="yellow"
                    x={0}
                    y={0}
                    rotate={40}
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

function AltitudeMark({ altitude }: { altitude: number }) {
    return (
        <div
            class="absolute left-0 flex items-center gap-2 text-sm font-semibold text-text"
            style={{ top: topAt(altitude) }}
        >
            <span class="h-0.5 w-6 bg-text" />
            {altitude} m
        </div>
    );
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
                "absolute w-32 overflow-visible min-[1400px]:w-40",
                side === "left"
                    ? "left-[calc(25%-15rem)] -translate-x-1/2"
                    : "right-[calc(25%-15rem)] translate-x-1/2",
            )}
            style={{ top: topAt(altitude) }}
            viewBox="-90 -90 180 180"
        >
            <Floating delay={altitude / 700}>{children}</Floating>
        </svg>
    );
}
