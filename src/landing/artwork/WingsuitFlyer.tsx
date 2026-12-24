import { Helmet } from "#app/landing/artwork/Helmet.tsx";
import {
    FILL,
    FILL_SHADE,
    placementTransform,
    STROKE,
    type ArtColor,
    type Placement,
} from "#app/landing/artwork/types.ts";

/**
 * Wingsuit from its left side and above: flying to the left with the head up
 * and the arms arched back. In the units of `Skydiver`, so the same scale gives
 * a person of the same size.
 */
export function WingsuitFlyer({
    suit,
    trim = "shell",
    ...placement
}: Placement & { suit: ArtColor; trim?: ArtColor }) {
    return (
        <g
            transform={placementTransform(placement)}
            stroke-linecap="round"
            stroke-linejoin="round"
        >
            {/* Chest up from level flight */}
            <g transform="rotate(8)">
                {/* Gloves and boots */}
                <path
                    class="fill-none stroke-art-ink stroke-7"
                    d="M12-32 18-34M10 38 16 41M62-13 68-14M64 17 70 18"
                />

                {/* Far arm wing, then the body and the tail in one piece */}
                <path
                    class={FILL_SHADE[suit]}
                    d="M-22-6Q-6-26 12-34 20-37 23-31 29-19 60-14L20 0Z"
                />
                <path
                    class={FILL[suit]}
                    d="M-27-6Q-10-12 12-10 36-11 60-16 65-16 66-11 70 2 67 16 65 21 60 20 36 14 8 13-12 14-26 7-32 0-27-6Z"
                />
                <path
                    class={FILL[trim]}
                    d="M42-1 54-11 60-11 53 2 61 15 55 15Z"
                />

                {/* Near arm wing from wrist to ankle, with ribs and a zip */}
                <path
                    class={FILL[suit]}
                    d="M-24 4Q-8 28 10 41 18 45 22 38 29 24 63 18L12 0Z"
                />
                <path
                    class="fill-none stroke-art-ink stroke-1 opacity-30"
                    d="M2 16 17 38M14 14 28 27M28 14 42 21"
                />
                <path
                    class="fill-none stroke-art-ink stroke-[1.8] opacity-75"
                    d="M-16 8Q18 7 62 17"
                />

                {/* Sleeves */}
                <path
                    class="fill-none stroke-art-ink stroke-8"
                    d="M-19-8Q-6-23 11-31"
                />
                <path
                    class="fill-none stroke-art-ink stroke-9"
                    d="M-21 5Q-8 25 9 37"
                />

                {/* Parachute container */}
                <rect
                    class="fill-art-ink"
                    x="-20"
                    y="-8"
                    width="33"
                    height="14"
                    rx="6"
                />
                <path
                    class={`fill-none stroke-[1.8] ${STROKE[trim]}`}
                    d="M-9-4V2M3-4V2"
                />

                <Helmet x={-37} y={-4} facing={14} />
            </g>
        </g>
    );
}
