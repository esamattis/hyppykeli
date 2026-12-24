/** Helmet from the side. `facing` is in degrees clockwise from left. */
export function Helmet({
    x,
    y,
    facing = 0,
}: {
    x: number;
    y: number;
    facing?: number;
}) {
    return (
        <g transform={`translate(${x} ${y}) rotate(${facing})`}>
            <circle class="fill-art-shell" r="10.5" />
            <path
                class="fill-art-ink"
                d="M-10-3.5Q-3-5-2 0T-7 8Q-11 4-10-3.5Z"
            />
        </g>
    );
}
