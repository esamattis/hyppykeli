import {
    FILL,
    STROKE,
    type ArtColor,
    type Placement,
} from "#app/landing/artwork/types.ts";

/**
 * The suit of `WingsuitFlyer` seen from above, about 150 units from hand to
 * hand. Keep the sleeves, zips, ribs, chevron and container alike in both.
 * It flies up in the picture until rotated. Lower `foreshorten` to look at it
 * more from the side, like at something lying on a table.
 */
export function WingsuitFromAbove({
    suit,
    trim = "shell",
    foreshorten = 1,
    x,
    y,
    scale = 1,
    rotate = 0,
}: Omit<Placement, "flip"> & {
    suit: ArtColor;
    trim?: ArtColor;
    foreshorten?: number;
}) {
    return (
        <g
            transform={`translate(${x} ${y}) scale(${scale} ${scale * foreshorten}) rotate(${rotate})`}
            stroke-linecap="round"
            stroke-linejoin="round"
        >
            {/* Gloves and boots */}
            <path
                class="fill-none stroke-art-ink stroke-9"
                d="M-70-8-76-2M70-8 76-2M-46 80-49 90M46 80 49 90"
            />

            {/* Neck, then the arm wings, body and tail in one piece */}
            <path class={FILL[suit]} d="M-8-54H8L14-40H-14Z" />
            <path
                class={FILL[suit]}
                d="M-14-46Q-46-43-72-15L-75-1Q-60 1-54 7-50 12-50 24L-53 82Q-53 86-49 86.5Q0 91 49 86.5 53 86 53 82L50 24Q50 12 54 7 60 1 75-1L72-15Q46-43 14-46Z"
            />
            <path class={FILL[trim]} d="M0 46 28 72 28 82 0 63-28 82-28 72Z" />

            {/* Ribs of the arm wings and the zips beside the body */}
            <path
                class="fill-none stroke-art-ink stroke-[1.4] opacity-30"
                d="M-57-16-61-2M-45-22-46 14M-32-26-41 38M57-16 61-2M45-22 46 14M32-26 41 38"
            />
            <path
                class="fill-none stroke-art-ink stroke-[2.4] opacity-75"
                d="M-15-28Q-20 30-46 82M15-28Q20 30 46 82"
            />

            {/* Sleeves */}
            <path
                class="fill-none stroke-art-ink stroke-12"
                d="M-16-39Q-48-36-70-9M16-39Q48-36 70-9"
            />

            {/* Parachute container */}
            <rect
                class="fill-art-ink"
                x="-13"
                y="-38"
                width="26"
                height="44"
                rx="8"
            />
            <path
                class={`fill-none stroke-[2.4] ${STROKE[trim]}`}
                d="M-5-24H5M-5-8H5"
            />

            {/* Helmet with the visor in front */}
            <circle class="fill-art-shell" cy="-62" r="14" />
            <path
                class="fill-art-ink"
                d="M-10.5-71.3A14 14 0 0 1 10.5-71.3Q0-64-10.5-71.3Z"
            />
        </g>
    );
}
