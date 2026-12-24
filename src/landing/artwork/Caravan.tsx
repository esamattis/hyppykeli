import {
    placementTransform,
    type Placement,
} from "#app/landing/artwork/types.ts";

/**
 * Cessna 208 Caravan seen from its left side and slightly below, flying to the
 * left and a little towards the viewer, so it gets smaller towards the tail.
 * The jump door is on the left side behind the wing, so jumpers trail away from
 * it to the right and into the distance.
 */
export function Caravan(props: Placement) {
    return (
        <g transform={placementTransform(props)}>
            <LandingGear />

            {/* Fuselage */}
            <path
                class="fill-art-shell"
                d="M13.9 81.9C14.9 72 23.7 68 39.1 66.1L103.2 57.8 125.7 38.6C150.1 35.4 254.2 36.9 285.1 41.8L348.1 51.8 366.6 55.2C370.9 57.6 370.3 63.8 365.4 66.1L293.3 93.1C286.5 96.5 278.2 98.3 268.5 98.5L59.8 102.8C35.2 102.3 16.8 94.7 13.9 81.9Z"
            />
            <path
                class="fill-art-shell-shade"
                d="M16.8 89.8C67.2 95 232.4 92.4 290.6 83.2L369 60.7C369 63 367.8 65.3 365.4 66.1L293.3 93.1C286.5 96.5 278.2 98.3 268.5 98.5L59.8 102.8C39.1 102.2 23.7 97.6 16.8 89.8Z"
            />
            <path
                class="fill-art-red"
                d="M13.9 79.9C85.4 83.3 239.7 82 289.3 73.3L369.6 57.5 369 62.2 290.6 84C232.4 93.2 67.2 95.9 16.8 89.8 14.9 86.8 13.9 83.9 13.9 79.9Z"
            />

            {/* Fin */}
            <path
                class="fill-art-red"
                d="M304.1 43.8C326.5 43.5 336.7 30.1 345 5 346.8 0.3 349.4 -1.1 353.1 -0.9L366 -0.2C368.4 -0.1 369 1.5 369 4.6L367.2 56 348.1 55 304.1 45.5Z"
            />
            <path
                class="fill-none stroke-art-red-shade stroke-2"
                d="M358 -0.7 354.3 52.7"
            />

            {/* Cockpit and cabin windows */}
            <path
                class="fill-art-ink"
                d="M106.7 57.8 127.4 40.4 137.6 39.7L137.6 60.8L108.5 62.5ZM141.8 39.8L155.9 40.1L155.9 60.9L141.8 60.9Z"
            />
            <path
                class="fill-art-ink"
                d="M166.5 43.9L169.8 44Q173 44 173 47.6L173 55.7Q173 59.2 169.8 59.2L166.5 59.2Q163.3 59.2 163.3 55.6L163.3 47.4Q163.3 43.8 166.5 43.9ZM181.8 44.2L184.9 44.2Q188.1 44.3 188.1 47.8L188.1 55.8Q188.1 59.4 184.9 59.3L181.8 59.3Q178.6 59.3 178.6 55.7L178.6 47.7Q178.6 44.1 181.8 44.2ZM196.7 44.4L199.8 44.5Q202.9 44.5 202.9 48L202.9 55.9Q202.9 59.5 199.8 59.4L196.7 59.4Q193.6 59.4 193.6 55.9L193.6 47.9Q193.6 44.4 196.7 44.4ZM211.3 44.7L214.4 44.7Q217.4 44.8 217.4 48.3L217.4 56.1Q217.4 59.6 214.4 59.5L211.3 59.5Q208.3 59.5 208.3 56L208.3 48.1Q208.3 44.6 211.3 44.7ZM225.7 44.9L228.6 45Q231.6 45 231.6 48.5L231.6 56.2Q231.6 59.7 228.6 59.6L225.7 59.6Q222.7 59.6 222.7 56.1L222.7 48.3Q222.7 44.9 225.7 44.9ZM239.7 45.2L242.7 45.2Q245.6 45.3 245.6 48.7L245.6 56.4Q245.6 59.8 242.7 59.7L239.7 59.7Q236.8 59.7 236.8 56.3L236.8 48.6Q236.8 45.1 239.7 45.2Z"
            />
            {/* Jump door */}
            <path
                class="fill-art-ink"
                d="M258.5 45.5L281 45.9Q283.8 45.9 283.8 49.3L283.8 86.6Q283.8 89.9 281 90L258.5 90.3Q255.7 90.3 255.7 86.9L255.7 48.8Q255.7 45.4 258.5 45.5Z"
            />

            {/* Near tailplane, strut and wing, all seen from below */}
            <path
                class="fill-art-shell-shade"
                d="M336.7 56.4 355.6 32.2C356.8 30.7 358 30 359.9 30L367.2 30.2C369 30.3 369.6 31.9 369 34.2L365.4 58.3Z"
            />
            <path
                class="stroke-art-shell-shade stroke-5"
                d="M151 97.3 192.8 4.6"
                stroke-linecap="round"
            />
            <path
                class="fill-art-shell-shade"
                d="M125.7 40.4 203.7 -33.6C206.7 -36.9 209.8 -37.5 214.4 -37.2L233.8 -35.7C239 -35.4 240.5 -31.8 238.3 -26.8L188.1 42.5Z"
            />
            <path
                class="fill-art-shell"
                d="M125.7 40.4 203.7 -33.6C206.7 -36.9 209.8 -37.5 214.4 -37.2L219.7 -36.8L141 40.7Z"
            />
            <path
                class="fill-art-red"
                d="M191.2 -22.1 203.7 -33.6C206.7 -36.9 209.8 -37.5 214.4 -37.2L233.8 -35.7C239 -35.4 240.5 -31.8 238.3 -26.8L233.1 -19.5Z"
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
                d="M15.8 72C6 74 1 79 0 82 2 86 8 89.9 15.8 90.8Z"
            />
        </g>
    );
}

/** Drawn before the fuselage, which covers the upper ends of the legs. */
function LandingGear() {
    return (
        <>
            {/* Far main wheel, with its leg on the side facing the viewer */}
            <Tyre x={150} y={130} radius={7} />
            <path
                class="fill-art-shell-shade"
                d="M157 94 168 94 152.2 131.2A2.4 2.4 0 0 1 147.8 129.2Z"
            />

            {/* Nose wheel, held by a fork */}
            <Tyre x={57} y={127.5} radius={7.6} />
            <path
                class="fill-art-shell-shade"
                d="M59.5 94 67 94 64.2 115.5 59.4 128.1A2.5 2.5 0 0 1 54.6 126.7L57.4 114.5Z"
            />

            {/* Near main wheel, which hides the lower end of its leg */}
            <path
                class="fill-art-shell-shade"
                d="M173 94 191 94 186.5 128 179.5 128Z"
            />
            <Tyre x={183} y={128.5} radius={9.4} />
            <circle class="fill-art-shell-shade" cx="183" cy="128.5" r="4.2" />
        </>
    );
}

function Tyre(props: { x: number; y: number; radius: number }) {
    return (
        <circle
            class="fill-art-ink"
            cx={props.x}
            cy={props.y}
            r={props.radius}
        />
    );
}
