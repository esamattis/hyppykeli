import { cn } from "#app/shared/cn.ts";
import { toRadians } from "#app/shared/angles.ts";

export interface IconProps {
    name:
        | "weatherStation"
        | "screenAwake"
        | "separation"
        | "monitor"
        | "sun"
        | "moon"
        | "plane"
        | "plus"
        | "minus"
        | "settings"
        | "share"
        | "expand"
        | "fitView"
        | "globe"
        | "collapse"
        | "close"
        | "warning"
        | "help"
        | "table"
        | "up"
        | "forward"
        | "chart"
        | "wind"
        | "windLevels"
        | "compass"
        | "pen"
        | "undo"
        | "trash"
        | "menu"
        | "windCompass"
        | "lineChart"
        | "clouds"
        | "jumpRun"
        | "location"
        | "heading"
        | "rotateClockwise"
        | "rotateCounterclockwise"
        | "lightning"
        | "storm"
        | "arrow"
        | "calm"
        | "missing"
        | "cloudClear"
        | "cloudNsc"
        | "cloudFew"
        | "cloudScattered"
        | "cloudBroken"
        | "cloudOvercast"
        | "cloudRain"
        | "cloudSnow"
        | "cloudHail"
        | "cloudIcePellets"
        | "cloudMist"
        | "freezing"
        | "cloudFog";
    size?: number | string;
    label?: string;
    class?: string;
    rotation?: number;
}

interface WindArrowProps {
    direction: number | null | undefined;
    size?: number | string;
    label?: string;
}

const precipitationCloud = (
    <path
        d="M6 15a4 4 0 0 1-1-8 5 5 0 0 1 9-3 4 4 0 0 1 5 3 4 4 0 0 1-1 8Z"
        fill="var(--color-cloud-fill)"
    />
);

// All UI icon artwork lives here. Charts and the compass are data visualizations.
const artwork = {
    separation: <path d="M3 6v12M21 6v12M6 12h12M9 9l-3 3 3 3M15 9l3 3-3 3" />,
    screenAwake: (
        <>
            <rect x="5" y="2" width="14" height="20" rx="2" />
            <path d="m13 6-4 6h6l-4 6" />
        </>
    ),
    monitor: (
        <>
            <rect x="3" y="3" width="18" height="14" rx="2" />
            <path d="M12 17v4M8 21h8" />
        </>
    ),
    sun: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" />
        </>
    ),
    moon: <path d="M20.5 13a9 9 0 0 1-9.5-9.5A9 9 0 1 0 20.5 13Z" />,
    plane: (
        <path d="M12 3c-1 0-1.5 1-1.5 2v5L3 15v2l7.5-2v4L8 21v1l4-1 4 1v-1l-2.5-2v-4l7.5 2v-2L13.5 10V5c0-1-.5-2-1.5-2Z" />
    ),
    plus: <path d="M12 4v16M4 12h16" />,
    globe: (
        <>
            <circle cx="12" cy="12" r="9" />
            <ellipse cx="12" cy="12" rx="4" ry="9" />
            <path d="M3 12h18" />
        </>
    ),
    minus: <path d="M4 12h16" />,
    settings: (
        <>
            <path d="M4 6h16M4 12h16M4 18h16" />
            <circle cx="8" cy="6" r="2" />
            <circle cx="16" cy="12" r="2" />
            <circle cx="10" cy="18" r="2" />
        </>
    ),
    share: <path d="M12 16V3m-5 5 5-5 5 5M5 13v8h14v-8" />,
    expand: <path d="M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5" />,
    fitView: (
        <>
            <path d="M8 3H3v5M16 3h5v5M21 16v5h-5M8 21H3v-5" />
            <rect x="8" y="8" width="8" height="8" rx="1" />
        </>
    ),
    collapse: <path d="M3 8h5V3M21 8h-5V3M16 21v-5h5M8 21v-5H3" />,
    pen: <path d="m15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z" />,
    undo: <path d="M9 4 4 9l5 5M4 9h10a6 6 0 0 1 0 12h-3" />,
    trash: <path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7" />,
    close: <path d="M6 6l12 12M18 6L6 18" />,
    warning: (
        <>
            <path d="m12 3 10 18H2L12 3Z" fill="currentColor" />
            <path
                d="M12 9v5"
                stroke="var(--warning-icon-mark-color, var(--color-text))"
                stroke-width="2.4"
            />
            <circle
                cx="12"
                cy="17"
                r="1.2"
                fill="var(--warning-icon-mark-color, var(--color-text))"
                stroke="none"
            />
        </>
    ),
    help: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5" />
            <circle cx="12" cy="16" r="0.9" fill="currentColor" stroke="none" />
        </>
    ),
    table: (
        <>
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <path d="M3 9h18M3 15h18M9 9v12" />
        </>
    ),
    up: <path d="M12 20V4m-7 7 7-7 7 7" />,
    forward: <path d="m9 5 7 7-7 7" />,
    chart: <path d="M4 3v17h17M7 15l5-5 4 3 5-7M16 6h5v5" />,
    wind: (
        <path d="M3 8h13a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h6a2 2 0 1 1-2 2" />
    ),
    weatherStation: (
        <>
            <path d="M12 7v14M8 21h8M5 7h14" />
            <circle cx="5" cy="7" r="2" />
            <circle cx="19" cy="7" r="2" />
        </>
    ),
    compass: (
        <>
            <circle cx="12" cy="12" r="9" />
            <path d="m16 8-2.5 5.5L8 16l2.5-5.5L16 8Z" />
        </>
    ),
    windLevels: (
        <>
            <path d="m12 3 8 4-8 4-8-4 8-4Z" />
            <path d="m4 12 8 4 8-4" />
            <path d="m4 17 8 4 8-4" />
        </>
    ),
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
    windCompass: (
        <>
            <circle cx="12" cy="12" r="9.5" />
            <path d="M12 2.5v2.5M12 19v2.5M2.5 12h2.5M19 12h2.5" />
            <path d="m16.5 7.5-3 6-6 3 3-6Z" fill="currentColor" />
        </>
    ),
    lineChart: (
        <>
            <path d="M3 3v18h18" />
            <path d="m7 11 4-4 4 3 5-6" />
            <path d="m7 17 4-3 4 2 5-4" />
        </>
    ),
    clouds: (
        <>
            <path d="M9.5 6a4.5 4.5 0 0 1 8.5 1 3.4 3.4 0 0 1 3.5 5" />
            <path d="M6.5 20H16a3.75 3.75 0 0 0 .5-7.5 5.3 5.3 0 0 0-10-.5 4 4 0 0 0 0 8Z" />
        </>
    ),
    /** An aircraft with the groups that have left it. */
    jumpRun: (
        <>
            <g transform="translate(7.5 -1.5) rotate(45 9 9) scale(0.75)">
                <path
                    d="M12 3c-1 0-1.5 1-1.5 2v5L3 15v2l7.5-2v4L8 21v1l4-1 4 1v-1l-2.5-2v-4l7.5 2v-2L13.5 10V5c0-1-.5-2-1.5-2Z"
                    fill="currentColor"
                />
            </g>
            <path d="M9.2 14.8h.01M6 18h.01M2.8 21.2h.01" stroke-width="3" />
        </>
    ),
    location: (
        <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
        </>
    ),
    heading: (
        <>
            <path
                d="M17 7a7.071 7.071 0 0 0-10 0M7 3.5V7h3.5"
                stroke-width="1.2"
            />
            <path
                d="M7 17a7.071 7.071 0 0 0 10 0M13.5 17H17v3.5"
                stroke-width="1.2"
            />
            <path d="m7 17 3.5-3.5m3-3L17 7" />
            <circle cx="12" cy="12" r="2" />
        </>
    ),
    rotateClockwise: (
        <>
            <path
                d="M17 7a7.071 7.071 0 0 1 0 10M17 13.5V17h3.5"
                stroke-width="1.2"
            />
            <path d="m7 17 3.5-3.5m3-3L17 7" />
            <circle cx="12" cy="12" r="2" />
        </>
    ),
    rotateCounterclockwise: (
        <>
            <path
                d="M17 7a7.071 7.071 0 0 0-10 0M7 3.5V7h3.5"
                stroke-width="1.2"
            />
            <path d="m7 17 3.5-3.5m3-3L17 7" />
            <circle cx="12" cy="12" r="2" />
        </>
    ),
    lightning: (
        <path
            d="m13 2-9 12h7l-1 8 10-13h-7z"
            fill="var(--color-cloud-lightning)"
            stroke="var(--color-text)"
            stroke-width="1.2"
        />
    ),
    storm: (
        <>
            <path
                d="M6 16a4 4 0 0 1-1-7 6 6 0 0 1 11-3 5 5 0 0 1 3 10h-2"
                fill="var(--color-cloud-fill)"
            />
            <path
                d="M12 12l-4 6h4l-1 5 6-8h-4l1-3z"
                fill="var(--color-cloud-lightning)"
                stroke="var(--color-text)"
                stroke-width="1.2"
            />
        </>
    ),
    cloudClear: (
        <g stroke="var(--color-cloud-sun)">
            <circle cx="12" cy="12" r="4" fill="var(--color-cloud-sun)" />
            <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5" />
        </g>
    ),
    cloudNsc: (
        <>
            <g stroke="var(--color-cloud-sun)">
                <circle cx="9" cy="9" r="3.5" fill="var(--color-cloud-sun)" />
                <path d="M9 2v1M2 9h1M4 4l1 1M14 4l-1 1M5 15l-1 1" />
            </g>
            <path
                d="M13 19h6a3 3 0 0 0 0-6 4 4 0 0 0-7.5 1A2.5 2.5 0 0 0 13 19Z"
                fill="var(--color-cloud-fill)"
            />
        </>
    ),
    cloudFew: (
        <>
            <g stroke="var(--color-cloud-sun)">
                <circle cx="7" cy="7" r="3" fill="var(--color-cloud-sun)" />
                <path d="M7 1v1M1 7h1M2.5 2.5l1 1M11.5 2.5l-1 1" />
            </g>
            <path
                d="M6 19h12a4 4 0 0 0 0-8 5 5 0 0 0-9.5 1A3.5 3.5 0 0 0 6 19Z"
                fill="var(--color-cloud-fill)"
            />
        </>
    ),
    cloudScattered: (
        <>
            <path
                d="M4 10h8a3 3 0 0 0 0-6 4 4 0 0 0-7.5 1A2.5 2.5 0 0 0 4 10Z"
                fill="var(--color-cloud-fill)"
            />
            <path
                d="M11 21h9a3 3 0 0 0 0-6 4 4 0 0 0-7.5 1A2.5 2.5 0 0 0 11 21Z"
                fill="var(--color-cloud-fill)"
            />
        </>
    ),
    cloudBroken: (
        <>
            <path
                d="M4 12a3 3 0 0 1 0-6 5 5 0 0 1 9-2 4 4 0 0 1 6 5"
                fill="var(--color-cloud-fill)"
            />
            <path
                d="M7 20h12a4 4 0 0 0 0-8 5 5 0 0 0-9.5 1A3.5 3.5 0 0 0 7 20Z"
                fill="var(--color-cloud-fill)"
            />
        </>
    ),
    cloudOvercast: (
        <>
            <path
                d="M4 11a3 3 0 0 1 0-6 5 5 0 0 1 9-2 4 4 0 0 1 6 5"
                fill="var(--color-cloud-fill)"
            />
            <path
                d="M6 19h12a4 4 0 0 0 0-8 5 5 0 0 0-9.5 1A3.5 3.5 0 0 0 6 19Z"
                fill="var(--color-cloud-fill)"
            />
            <path d="M4 23h16" />
        </>
    ),
    cloudRain: (
        <>
            {precipitationCloud}
            <path d="m7 18-1 3m6-3-1 3m6-3-1 3" />
        </>
    ),
    cloudSnow: (
        <>
            {precipitationCloud}
            <path
                d="M7 18v5m-2-4 4 3m-4 0 4-3M17 18v5m-2-4 4 3m-4 0 4-3"
                stroke-width="1.2"
            />
        </>
    ),
    cloudHail: (
        <>
            {precipitationCloud}
            <circle cx="6" cy="20" r="2" fill="currentColor" />
            <circle cx="12" cy="22" r="2" fill="currentColor" />
            <circle cx="18" cy="20" r="2" fill="currentColor" />
        </>
    ),
    cloudIcePellets: (
        <>
            {precipitationCloud}
            <path
                d="m6 18 1.5 2L6 22l-1.5-2ZM12 19l1.5 2-1.5 2-1.5-2ZM18 18l1.5 2-1.5 2-1.5-2Z"
                stroke-width="1.2"
            />
        </>
    ),
    cloudMist: (
        <>
            {precipitationCloud}
            <path d="M4 19h6m4 0h6M7 23h10" />
        </>
    ),
    freezing: (
        <>
            <path
                d="M8 3v18M3 7l10 10M3 17 13 7M5 4l3 3 3-3M5 20l3-3 3 3M2 10l4-1-1-4M2 14l4 1-1 4M14 10l-4-1 1-4M14 14l-4 1 1 4"
                stroke-width="1.2"
            />
            <path d="M19 11s-3 4-3 6a3 3 0 0 0 6 0c0-2-3-6-3-6Z" />
        </>
    ),
    cloudFog: (
        <>
            <path
                d="M6 15a4 4 0 0 1-1-8 5 5 0 0 1 9-3 4 4 0 0 1 5 3 4 4 0 0 1-1 8Z"
                fill="var(--color-cloud-fill)"
            />
            <path d="m7 8 3 1M17 8l-3 1M10 13q2-2 4 0M2 19h13M18 19h4M5 23h3M11 23h8" />
            <circle cx="9" cy="10" r="0.7" fill="currentColor" stroke="none" />
            <circle cx="15" cy="10" r="0.7" fill="currentColor" stroke="none" />
        </>
    ),
    arrow: (
        <path d="M12 3 21 21 12 17 3 21Z" fill="currentColor" stroke="none" />
    ),
    calm: <circle cx="12" cy="12" r="4" />,
    missing: <path d="M7 12h10" />,
};

export function Icon({
    name,
    size = "1em",
    label,
    class: className,
    rotation = 0,
}: IconProps) {
    return (
        <svg
            class={cn("Icon inline-block shrink-0 align-middle", className)}
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.8"
            stroke-linecap="round"
            stroke-linejoin="round"
            role={label ? "img" : undefined}
            aria-label={label}
            aria-hidden={label ? undefined : "true"}
            focusable="false"
        >
            <g transform={`rotate(${rotation} 12 12)`}>{artwork[name]}</g>
        </svg>
    );
}

export function WindArrow({ direction, size = "1em", label }: WindArrowProps) {
    if (direction == null || !Number.isFinite(direction) || direction < 0) {
        return null;
    }

    // Bearings name the wind's origin. Our north-facing arrow shows its travel.
    return (
        <Icon
            name="arrow"
            size={size}
            label={label}
            rotation={direction + 180}
        />
    );
}

/**
 * A weather-shaped cloud-cover symbol for compact forecasts. The exact value
 * is still shown as text; the symbol groups it into quickly scannable 20%
 * steps.
 */
export function CloudCoverIcon({
    percentage,
    size = "1em",
}: {
    percentage: number;
    size?: number | string;
}) {
    const step = Math.round(Math.min(100, Math.max(0, percentage)) / 20);

    const names = [
        "cloudClear",
        "cloudNsc",
        "cloudFew",
        "cloudScattered",
        "cloudBroken",
        "cloudOvercast",
    ] as const;

    return <Icon name={names[step] ?? "cloudOvercast"} size={size} />;
}

export function PieChart({
    percentage,
    class: className,
}: {
    percentage: number;
    class?: string;
}) {
    const adjustedPercentage = Math.min(100, Math.max(0, percentage));
    const angle = (adjustedPercentage / 100) * 360;
    const largeArcFlag = angle > 180 ? 1 : 0;
    // SVG angles start at three o'clock, the chart at twelve.
    const endAngle = toRadians(angle - 90);
    const endX = 50 + 50 * Math.cos(endAngle);
    const endY = 50 + 50 * Math.sin(endAngle);

    return (
        <svg
            class={cn("pie", className)}
            width="20"
            height="20"
            viewBox="0 0 100 100"
        >
            <circle
                cx="50"
                cy="50"
                r="50"
                fill={
                    percentage >= 100 ? "currentColor" : "var(--color-surface)"
                }
                stroke="currentColor"
                stroke-width="1"
            />
            <path
                d={`M 50 50 L 50 0 A 50 50 0 ${largeArcFlag} 1 ${endX} ${endY} Z`}
                fill="currentColor"
            />
        </svg>
    );
}
