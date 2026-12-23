import { t } from "#app/i18n/index.ts";

/** Frame the map in direction mode and explain it until the user drags. */
export function DirectionOverlay({ dragging }: { dragging: boolean }) {
    return (
        <>
            {!dragging ? (
                <div
                    class="direction-hint text-rem-0-8 py-2 px-3"
                    role="status"
                >
                    {t("map.directionPrompt")}
                </div>
            ) : null}
            <svg class="direction-border" aria-hidden="true">
                <rect x="1.5" y="1.5" />
            </svg>
        </>
    );
}
