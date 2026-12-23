import { toRadians } from "#app/shared/angles.ts";
import {
    FILL,
    FILL_SHADE,
    placementTransform,
    round,
    type ArtColor,
    type Placement,
} from "#app/landing/artwork/types.ts";

const CELL_COUNT = 9;
const HALF_SPAN_DEGREES = 58;
const TOP_RADIUS = 104;
const NOSE_RADIUS = 90;
/** How much each cell bulges out between its ribs. */
const BULGE = 4;

/**
 * Nine-cell ram-air canopy flying towards the viewer, seen slightly from below.
 * About 200 units wide, with the pilot's harness near the origin.
 */
export function Canopy({
    colors,
    ...placement
}: Placement & {
    /** Repeated from the center cell towards both wing tips. */
    colors: ArtColor[];
}) {
    const cells = Array.from({ length: CELL_COUNT }, (_, index) => index);

    return (
        <g transform={placementTransform(placement)}>
            <SuspensionLines />
            {cells.map((index) => (
                <Cell
                    key={index}
                    index={index}
                    color={
                        colors[distanceFromCenter(index) % colors.length] ??
                        "shell"
                    }
                />
            ))}
            <Pilot />
        </g>
    );
}

function Cell({ index, color }: { index: number; color: ArtColor }) {
    const left = ribAngle(index);
    const right = ribAngle(index + 1);
    const middle = (left + right) / 2;

    const nose = [
        `M${onNose(left, TOP_RADIUS)}`,
        `Q${onNose(middle, TOP_RADIUS + 2 * BULGE)} ${onNose(right, TOP_RADIUS)}`,
        `L${onNose(right, NOSE_RADIUS)}`,
        `Q${onNose(middle, NOSE_RADIUS + BULGE)} ${onNose(left, NOSE_RADIUS)}Z`,
    ].join("");

    const bottom = [
        `M${onNose(left, NOSE_RADIUS)}`,
        `Q${onNose(middle, NOSE_RADIUS + BULGE)} ${onNose(right, NOSE_RADIUS)}`,
        `L${onTail(right, 0)}`,
        `Q${onTail(middle, BULGE)} ${onTail(left, 0)}Z`,
    ].join("");

    const inset = (right - left) * 0.14;
    const openingTop = TOP_RADIUS - 2;
    const openingBottom = NOSE_RADIUS + 4.5;
    const opening = [
        `M${onNose(left + inset, openingTop)}`,
        `Q${onNose(middle, openingTop + BULGE)} ${onNose(right - inset, openingTop)}`,
        `L${onNose(right - inset, openingBottom)}`,
        `Q${onNose(middle, openingBottom + BULGE / 2)} ${onNose(left + inset, openingBottom)}Z`,
    ].join("");

    return (
        <>
            <path class={FILL_SHADE[color]} d={bottom} />
            <path class={FILL[color]} d={nose} />
            <path class="fill-art-ink opacity-80" d={opening} />
        </>
    );
}

function SuspensionLines() {
    const lines = Array.from({ length: CELL_COUNT + 1 }, (_, rib) => {
        const angle = ribAngle(rib);
        const side = angle < 0 ? -1 : 1;
        return `M${onNose(angle, NOSE_RADIUS)}L${side * 8}-12M${onTail(angle, 0)}L${side * 8}-12`;
    });

    return (
        <>
            <path
                class="fill-none stroke-art-ink stroke-[0.7] opacity-55"
                d={lines.join("")}
            />
            <path
                class="fill-none stroke-art-ink stroke-2"
                d="M-8-12-5 14M8-12 5 14M-9-12H9"
            />
        </>
    );
}

function Pilot() {
    return (
        <g stroke-linecap="round" stroke-linejoin="round">
            <path
                class="fill-none stroke-art-ink stroke-[4.5]"
                d="M-5 16-13 10-10-3M5 16 13 10 10-3M-3 33-5 44-4 55M3 33 5 44 6 54"
            />
            <path class="stroke-art-ink stroke-12" d="M0 19V30" />
            <path
                class="stroke-art-shell stroke-2"
                d="M-4 15V30M4 15V30M-4 23H4"
            />
            <circle class="fill-art-shell" cy="7" r="6" />
            <path class="fill-art-ink" d="M-5 5.5H5Q5 11 0 11T-5 5.5Z" />
        </g>
    );
}

function distanceFromCenter(cell: number) {
    return Math.abs(cell - (CELL_COUNT - 1) / 2);
}

function ribAngle(rib: number) {
    return (rib / CELL_COUNT) * 2 * HALF_SPAN_DEGREES - HALF_SPAN_DEGREES;
}

function onNose(degrees: number, radius: number) {
    const angle = toRadians(degrees);
    const x = round(radius * Math.sin(angle) * 1.12);
    const y = round(-radius * Math.cos(angle) - 10);
    return `${x} ${y}`;
}

/** The trailing edge is farther away, which puts it lower in the picture. */
function onTail(degrees: number, bulge: number) {
    const angle = toRadians(degrees);
    const radius = NOSE_RADIUS + bulge;
    const x = round(radius * Math.sin(angle) * 1.02);
    const y = round(-radius * Math.cos(angle) * 0.92 - 1);
    return `${x} ${y}`;
}
