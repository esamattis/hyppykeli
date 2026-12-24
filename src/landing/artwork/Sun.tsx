import {
    placementTransform,
    type Placement,
} from "#app/landing/artwork/types.ts";
import { cn } from "#app/shared/cn.ts";

/** A sun disc of radius 40 in a stepped halo, centered on the origin. */
export function Sun({
    class: className,
    ...placement
}: Placement & { class?: string }) {
    return (
        <g class={className} transform={placementTransform(placement)}>
            <circle class="fill-art-sun-halo opacity-15" r={92} />
            <circle class="fill-art-sun-halo opacity-25" r={64} />
            <circle class="fill-art-sun" r={40} />
        </g>
    );
}

/** Glitter below a low sun, from the shore at the origin towards the viewer. */
export function SunReflection({
    class: className,
    ...placement
}: Placement & { class?: string }) {
    return (
        <path
            class={cn("stroke-art-sun stroke-4 opacity-80", className)}
            transform={placementTransform(placement)}
            stroke-linecap="round"
            d="M-34 5H34M-22 15H28M-26 25H12M-10 35H18"
        />
    );
}
