import {
    placementTransform,
    round,
    type Placement,
} from "#app/landing/artwork/types.ts";

/** Billows of a cumulus with a flat base at y = 0: center x, center y, radius. */
const SHAPES = {
    wide: [
        [-78, -16, 16],
        [-48, -30, 28],
        [-8, -48, 38],
        [36, -36, 32],
        [70, -20, 20],
    ],
    small: [
        [-34, -13, 13],
        [-8, -24, 24],
        [22, -15, 15],
    ],
} as const;

export function Cloud({
    shape = "wide",
    far = false,
    ...placement
}: Placement & { shape?: keyof typeof SHAPES; far?: boolean }) {
    const billows = SHAPES[shape];

    return (
        <g transform={placementTransform(placement)}>
            <path
                class={far ? "fill-art-cloud-far" : "fill-art-cloud-shade"}
                d={billowPath(billows)}
            />
            {!far && (
                <path
                    class="fill-art-cloud dark:fill-art-cloud-far"
                    transform="translate(0 -7)"
                    d={billowPath(billows)}
                />
            )}
        </g>
    );
}

type Billows = (typeof SHAPES)[keyof typeof SHAPES];

/** All circles and the base in one path, so that overlaps do not show. */
function billowPath(billows: Billows) {
    const circles = billows.map(
        ([x, y, radius]) =>
            `M${x - radius} ${y}a${radius} ${radius} 0 1 1 ${2 * radius} 0a${radius} ${radius} 0 1 1 ${-2 * radius} 0Z`,
    );

    const first = billows[0];
    const last = billows[billows.length - 1] ?? first;
    const base = `M${first[0]} ${-2 * first[2]}H${last[0]}V0H${first[0]}Z`;

    return circles.join("") + base;
}

/** Relative widths of the billows along a cloud bank. */
const BANK_PATTERN = [1, 1.5, 0.8, 1.3, 1.9, 0.9, 1.4, 1.1, 1.7, 0.7];

/** A layer of cloud tops from edge to edge, filled down to `bottom`. */
export function CloudBank({
    y,
    bottom,
    billow,
    offset = 0,
    class: className,
}: {
    y: number;
    bottom: number;
    /** Width of an average billow. */
    billow: number;
    /** Starts the pattern elsewhere, so that layers do not line up. */
    offset?: number;
    class: string;
}) {
    // Far past the view box, because wide screens show more than it.
    const start = -1500;
    const end = 3500;
    let x = start;
    let path = `M${start} ${bottom}V${y}`;

    for (let index = offset; x < end; index++) {
        const width = billow * (BANK_PATTERN[index % BANK_PATTERN.length] ?? 1);
        const radius = round(width * 0.56);
        path += `a${radius} ${radius} 0 0 1 ${round(width)} 0`;
        x += width;
    }

    return <path class={className} d={`${path}V${bottom}Z`} />;
}
