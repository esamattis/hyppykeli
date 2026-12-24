import type { JSX } from "preact";
import { Helmet } from "#app/landing/artwork/Helmet.tsx";
import {
    FILL,
    placementTransform,
    STROKE,
    type ArtColor,
    type Placement,
} from "#app/landing/artwork/types.ts";

export type SkydiverPose = "angle" | "belly" | "box" | "sit" | "track";

interface PoseDrawing {
    /** Arms and legs behind the body. */
    farLimbs?: string;
    nearLimbs: string;
    torso: string;
    rig: JSX.Element;
    head: { x: number; y: number };
    /** Where the visor points, degrees clockwise from left. */
    facing: number;
}

/** Every pose is centered on the origin and about 100 units long. */
const POSES: Record<SkydiverPose, PoseDrawing> = {
    // From the side: steep angle flight, head first down to the left.
    angle: {
        farLimbs: "M-10 16 10 24 22 10M8-8 10-34 26-54",
        nearLimbs: "M-13 12-34 6-42-14M9-8 32-18 48-40",
        torso: "M-12 15 8-8",
        rig: <path d="M-27 6-10-15Q-6-19-2-15L4-9-17 15Z" />,
        head: { x: -22, y: 32 },
        facing: -50,
    },
    // From the side: arched, falling flat and facing left.
    belly: {
        farLimbs: "M-14 0-30-12-44-26M20 2 38-2 46-24",
        nearLimbs: "M-15 3-22-12-38-20M20 4 40 8 52-14",
        torso: "M-14 1Q4 9 20 2",
        rig: <path d="M-17-15 14-13Q19-12 18-6L-16-6Z" />,
        head: { x: -31, y: 1 },
        facing: 0,
    },
    // From below: the basic box position, head up in the picture.
    box: {
        nearLimbs:
            "M-10-14-32-16-36-40M10-14 32-16 36-40M-7 16-18 34-22 56M7 16 18 34 22 56",
        torso: "M0-12V14",
        rig: <path d="M-16-18H-11V10H-16ZM11-18H16V10H11Z" />,
        head: { x: 0, y: -32 },
        facing: 90,
    },
    // From the side: sitting upright and facing left.
    sit: {
        farLimbs: "M2-16-16-24-20-44M4 16-20 10-26 36",
        nearLimbs: "M2-14 20-24 34-42M4 16-18 20-16 46",
        torso: "M2-14 5 12",
        rig: <path d="M10-22Q18-22 19-16L21 6 13 8Z" />,
        head: { x: -1, y: -34 },
        facing: 0,
    },
    // From the side: diving away to the left, arms swept back.
    track: {
        farLimbs: "M-16 6 8 18M22-4 52-12",
        nearLimbs: "M-16 4 6-14 22-22M22-2 40-4 58-16",
        torso: "M-16 6 22-3",
        rig: <path d="M-18-9 14-19Q19-19 19-14L18-10-16-1Z" />,
        head: { x: -32, y: 11 },
        facing: -15,
    },
};

export function Skydiver({
    pose,
    suit,
    rig = "blue",
    ...placement
}: Placement & { pose: SkydiverPose; suit: ArtColor; rig?: ArtColor }) {
    const drawing = POSES[pose];
    const { head } = drawing;

    return (
        <g
            transform={placementTransform(placement)}
            stroke-linecap="round"
            stroke-linejoin="round"
        >
            {drawing.farLimbs && (
                <path
                    class="fill-none stroke-art-ink stroke-9"
                    d={drawing.farLimbs}
                />
            )}
            <g class={FILL[rig]}>{drawing.rig}</g>
            <path
                class="fill-none stroke-art-ink stroke-10"
                d={drawing.nearLimbs}
            />
            <path
                class={`fill-none stroke-20 ${STROKE[suit]}`}
                d={drawing.torso}
            />
            <Helmet x={head.x} y={head.y} facing={drawing.facing} />
        </g>
    );
}
