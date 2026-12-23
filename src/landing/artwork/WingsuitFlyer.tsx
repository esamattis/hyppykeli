import {
    FILL,
    FILL_SHADE,
    STROKE,
    type ArtColor,
    type Placement,
} from "#app/landing/artwork/types.ts";

/**
 * Modern wingsuit seen from above, about 150 units from hand to hand: short
 * swept arm wings, straight sides down to the feet and a full tail between them.
 * It flies up in the picture until rotated. Lower `foreshorten` to look at it
 * more from the side, like at something lying on a table.
 */
export function WingsuitFlyer({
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
        >
            {/* Gloves and boots */}
            <path
                class="stroke-art-ink stroke-9"
                stroke-linecap="round"
                d="M-71-8-76-3M71-8 76-3M-46 80-49 89M46 80 49 89"
            />

            {/* The whole wing, then the legs inside it */}
            <path
                class={FILL[suit]}
                d="M-14-46Q-46-43-72-15L-75-1Q-60 1-54 7-50 12-50 24L-53 82Q-53 86-49 86.5Q0 91 49 86.5 53 86 53 82L50 24Q50 12 54 7 60 1 75-1L72-15Q46-43 14-46Z"
            />
            <path
                class={FILL_SHADE[suit]}
                d="M-15-10-51 80-40 87Q-14 44 0 20 14 44 40 87L51 80 15-10Z"
            />

            {/* Printed chevrons on the tail */}
            <path
                class={FILL[trim]}
                d="M0 40 18 70 23 79 0 58-23 79-18 70ZM0 66 17 82 18 88 0 76-18 88-17 82Z"
            />

            {/* Inflated cells between lengthwise ribs */}
            <path
                class="fill-none stroke-art-ink stroke-1 opacity-30"
                d="M-63-20V0M63-20V0M-53-26V7M53-26V7M-43-30V60M43-30V60M-33-33V34M33-33V34M-23-33V8M23-33V8M-20 56V88M20 56V88M-10 38V89M10 38V89"
            />

            {/* Dark shoulders and leading edge */}
            <path
                class="fill-art-ink"
                d="M-14-46Q-46-43-72-15L-74-7Q-48-31-15-31L-12-22H12L15-31Q48-31 74-7L72-15Q46-43 14-46Z"
            />

            {/* Rig and helmet */}
            <rect
                class="fill-art-ink"
                x="-13"
                y="-46"
                width="26"
                height="42"
                rx="6"
            />
            <path
                class={`fill-none stroke-2 ${STROKE[trim]}`}
                stroke-linecap="round"
                d="M-7-26H7M-6-11H6"
            />
            <circle class="fill-art-ink" cy="-55" r="12" />
            <circle class="fill-art-shell" cy="-57" r="9.5" />
        </g>
    );
}
