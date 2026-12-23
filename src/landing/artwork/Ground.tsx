import {
    placementTransform,
    type Placement,
} from "#app/landing/artwork/types.ts";

/** Smooth hills from `start` to `end`, filled down to `bottom`. */
export function Hills({
    start,
    end,
    y,
    bottom,
    height,
    width,
    class: className,
}: {
    start: number;
    end: number;
    /** Halfway between the hilltops and the valleys. */
    y: number;
    bottom: number;
    /** From the valleys to the hilltops. */
    height: number;
    width: number;
    class: string;
}) {
    // Each "t" mirrors the curve before it, so hills and valleys alternate.
    const curveCount = Math.ceil((end - start) / width);
    const curves = `t${width} 0`.repeat(curveCount - 1);

    return (
        <path
            class={className}
            d={`M${start} ${bottom}V${y}q${width / 2} ${-height} ${width} 0${curves}V${bottom}Z`}
        />
    );
}

/** A spruce 100 units tall, standing on the origin and lit from the left. */
export function Spruce(props: Placement) {
    return (
        <g
            transform={placementTransform(props)}
            class="stroke-3"
            stroke-linejoin="round"
        >
            <path class="fill-art-ink" d="M-3-12H3V0H-3Z" />
            <path
                class="fill-art-forest-middle stroke-art-forest-middle"
                d="M0-98 13-68H7L19-39H11L24-10H-24L-11-39H-19L-7-68H-13Z"
            />
            <path
                class="fill-art-forest-near stroke-art-forest-near"
                d="M0-98 13-68H7L19-39H11L24-10H3Q9-50 0-98Z"
            />
        </g>
    );
}

/** A windsock 100 units tall, standing on the origin. The wind is from the left. */
export function Windsock(props: Placement) {
    return (
        <g transform={placementTransform(props)}>
            <path
                class="stroke-art-ink stroke-3"
                stroke-linecap="round"
                d="M0 0V-98"
            />
            <path class="fill-art-red" d="M0-98 62-84V-72L0-74Z" />
            <path
                class="fill-art-shell"
                d="M13-95.1 26-92.2V-73.2L13-73.6ZM39-89.2 51-86.5V-72.4L39-72.8Z"
            />
        </g>
    );
}
