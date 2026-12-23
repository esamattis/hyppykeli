import { t } from "#app/i18n/index.ts";

/** Frame the map in direction mode and explain it until the user drags. */
export function DirectionOverlay({ dragging }: { dragging: boolean }) {
    return (
        <>
            {!dragging ? (
                <div
                    class="direction-hint pointer-events-none absolute top-3 left-1/2 z-600 max-w-[calc(100%-100px)] -translate-x-1/2 rounded-sm border border-primary bg-surface px-3 py-2 text-center text-xs text-text"
                    role="status"
                >
                    {t("map.directionPrompt")}
                </div>
            ) : null}
            <svg
                class="direction-border pointer-events-none absolute inset-0 z-700 size-full"
                aria-hidden="true"
            >
                <rect
                    class="h-[calc(100%-3px)] w-[calc(100%-3px)] animate-direction-dashes fill-none stroke-(--map-direction-color) stroke-3 [animation-play-state:var(--animation-play-state,running)]! [stroke-dasharray:8_6] motion-reduce:animate-none"
                    x="1.5"
                    y="1.5"
                />
            </svg>
        </>
    );
}
