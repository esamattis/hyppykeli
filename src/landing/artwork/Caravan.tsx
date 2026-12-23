import {
    placementTransform,
    type Placement,
} from "#app/landing/artwork/types.ts";

/**
 * Cessna 208 Caravan seen from its left side and slightly below, nose to the
 * left. The jump door is on the left side behind the wing, so jumpers
 * trail away from it to the right.
 */
export function Caravan(props: Placement) {
    return (
        <g transform={placementTransform(props)}>
            <LandingGear />

            {/* Cargo pod and fuselage */}
            <path
                class="fill-art-shell-shade"
                d="M84 98H330C326 111 312 117 292 117H122C102 117 90 110 84 98Z"
            />
            <path
                class="fill-art-shell"
                d="M14 82C15 72 24 68 40 66L110 57 136 36C165 32 300 31 344 36L440 47 470 51C477 54 476 62 468 65L356 98C346 102 334 104 320 104H62C36 103 17 95 14 82Z"
            />
            <path
                class="fill-art-shell-shade"
                d="M17 90C70 96 270 96 352 86L474 58C474 61 472 64 468 65L356 98C346 102 334 104 320 104H62C40 103 24 98 17 90Z"
            />
            <path
                class="fill-art-red"
                d="M14 80C90 84 280 84 350 74L475 54 474 60 352 87C270 97 70 97 17 90 15 87 14 84 14 80Z"
            />

            {/* Fin */}
            <path
                class="fill-art-red"
                d="M372 38C406 37 422 20 435-12 438-18 442-20 448-20H469C473-20 474-18 474-14L471 52 440 51 372 40Z"
            />
            <path
                class="fill-none stroke-art-red-shade stroke-2"
                d="M456-20 450 48"
            />

            {/* Cockpit and cabin windows */}
            <path
                class="fill-art-ink"
                d="M114 57 138 38 150 37V60L116 62ZM155 37H172V60H155Z"
            />
            {[181, 200, 219, 238, 257, 276].map((x) => (
                <rect
                    key={x}
                    class="fill-art-ink"
                    x={x}
                    y="41"
                    width="12"
                    height="17"
                    rx="4"
                />
            ))}
            <rect
                class="fill-art-ink"
                x="302"
                y="41"
                width="40"
                height="53"
                rx="4"
            />

            {/* Near tailplane, strut and wing, all seen from below */}
            <path
                class="fill-art-shell-shade"
                d="M422 53 452 22C454 20 456 19 459 19H471C474 19 475 21 474 24L468 55Z"
            />
            <path
                class="stroke-art-shell-shade stroke-5"
                d="M166 100 218-4"
                stroke-linecap="round"
            />
            <path
                class="fill-art-shell-shade"
                d="M136 38 232-48C236-52 240-53 246-53H272C279-53 281-49 278-43L212 39Z"
            />
            <path
                class="fill-art-shell"
                d="M136 38 232-48C236-52 240-53 246-53H253L154 38Z"
            />
            <path
                class="fill-art-red"
                d="M216-34 232-48C236-52 240-53 246-53H272C279-53 281-49 278-43L271-34Z"
            />

            {/* Propeller */}
            <ellipse
                class="fill-art-ink opacity-25"
                cx="11"
                cy="81"
                rx="5"
                ry="43"
            />
            <path
                class="fill-art-ink"
                d="M16 72C6 74 1 79 0 82 2 86 8 90 16 91Z"
            />
        </g>
    );
}

function LandingGear() {
    return (
        <>
            <g class="fill-none stroke-art-shell-shade stroke-5">
                <path d="M66 98 60 128M206 108 196 134M190 108 176 138" />
            </g>
            <g class="fill-art-ink">
                <circle cx="176" cy="140" r="8" />
                <circle cx="60" cy="130" r="8" />
                <circle cx="196" cy="137" r="10" />
            </g>
            <circle class="fill-art-shell-shade" cx="196" cy="137" r="4" />
        </>
    );
}
