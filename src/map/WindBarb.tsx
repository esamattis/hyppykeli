export function windBarbKnots(speed: number | null) {
    return speed !== null && Number.isFinite(speed) && speed >= 0
        ? Math.round((speed * 1.943844) / 5) * 5
        : null;
}

function UnknownWindBarb() {
    return (
        <svg width="32" height="36" viewBox="0 0 64 64" aria-hidden="true">
            <text
                x="32"
                y="40"
                text-anchor="middle"
                fill="currentColor"
                class="text-[28px]"
            >
                ?
            </text>
        </svg>
    );
}

// Lean the marks beyond the shortened shaft tip.
const SHAFT_TIP = 18;

/** Standard wind barbs use knots: a flag is 50, a full barb 10, a half barb 5. */
function createBarbMarks(knots: number) {
    const flags = Math.floor(knots / 50);
    const fullBarbs = Math.floor((knots % 50) / 10);
    const halfBarb = knots % 10 >= 5;
    const slots = Math.max(1, flags * 2 + fullBarbs + Number(halfBarb));
    const spacing = Math.min(5, (38 - SHAFT_TIP) / slots);

    let offset = 0;
    const marks = [];
    for (let index = 0; index < flags; index++) {
        const y = SHAFT_TIP + offset;

        marks.push(
            <path
                d={`M 32 ${y} L 47 ${y - 5} L 32 ${y + spacing * 2} Z`}
                fill="currentColor"
            />,
        );

        offset += spacing * 2;
    }

    for (let index = 0; index < fullBarbs; index++) {
        const y = SHAFT_TIP + offset;
        marks.push(<path d={`M 32 ${y} L 47 ${y - 5}`} />);
        offset += spacing;
    }

    if (halfBarb) {
        // A lone half barb is inset so that it cannot be read as a full one.
        const loneHalfBarb = fullBarbs === 0 && flags === 0;
        const y = SHAFT_TIP + offset + (loneHalfBarb ? spacing : 0);

        marks.push(<path d={`M 32 ${y} L 40 ${y - 2.5}`} />);
    }

    return marks;
}

export function WindBarb({
    speed,
    direction,
}: {
    speed: number | null;
    direction: number | null;
}) {
    const knots = windBarbKnots(speed);
    const validDirection = direction !== null && Number.isFinite(direction);
    const calm = speed === 0;
    if (knots === null || (!calm && !validDirection)) {
        return <UnknownWindBarb />;
    }

    return (
        <svg
            width="32"
            height="36"
            viewBox="0 0 64 64"
            aria-hidden="true"
            fill="none"
            stroke="currentColor"
            stroke-width="2.5"
            stroke-linecap="round"
            stroke-linejoin="round"
        >
            <g transform={`rotate(${direction ?? 0} 32 32)`}>
                <circle cx="32" cy={calm ? 32 : 50} r="5" />
                {calm ? null : (
                    <>
                        <path d={`M 32 45 L 32 ${SHAFT_TIP}`} />
                        {createBarbMarks(knots)}
                    </>
                )}
            </g>
        </svg>
    );
}
