/** Where a figure stands in a scene, in the units of the scene's view box. */
export interface Placement {
    x: number;
    y: number;
    scale?: number;
    /** Degrees clockwise. */
    rotate?: number;
    /** Mirror the figure so that it faces the other way. */
    flip?: boolean;
}

export type ArtColor = "red" | "yellow" | "blue" | "shell";

/** Full class names, because Tailwind finds them by scanning the source. */
export const FILL: Record<ArtColor, string> = {
    red: "fill-art-red",
    yellow: "fill-art-yellow",
    blue: "fill-art-blue",
    shell: "fill-art-shell",
};

export const FILL_SHADE: Record<ArtColor, string> = {
    red: "fill-art-red-shade",
    yellow: "fill-art-yellow-shade",
    blue: "fill-art-blue-shade",
    shell: "fill-art-shell-shade",
};

export const STROKE: Record<ArtColor, string> = {
    red: "stroke-art-red",
    yellow: "stroke-art-yellow",
    blue: "stroke-art-blue",
    shell: "stroke-art-shell",
};

export function placementTransform({
    x,
    y,
    scale = 1,
    rotate = 0,
    flip = false,
}: Placement) {
    const scaleX = flip ? -scale : scale;
    return `translate(${x} ${y}) rotate(${rotate}) scale(${scaleX} ${scale})`;
}

/** Keep generated path data short. */
export function round(value: number) {
    return Math.round(value * 10) / 10;
}
