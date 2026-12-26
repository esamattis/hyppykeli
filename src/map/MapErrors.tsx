import { cn } from "#app/shared/cn.ts";

const MESSAGE = "m-0 not-first:mt-1.5";

/** Errors shown over the map, unless it is expanded and lists them elsewhere. */
export function MapErrors({
    driftError,
    jumpRunError,
    shareError,
    landingUnavailable,
}: {
    driftError: string;
    jumpRunError: string;
    shareError: string;
    landingUnavailable: boolean;
}) {
    if (!driftError && !jumpRunError && !shareError) {
        return null;
    }

    return (
        <div
            class="map-errors pointer-events-none absolute bottom-[calc(80px+env(safe-area-inset-bottom))] left-3 z-700 max-w-[min(24rem,calc(100%-24px))] rounded-sm border border-warning bg-surface px-2.5 py-2 text-xs leading-[1.4] text-text shadow-floating map-busy:invisible @max-[361px]/dropzone-map:bottom-[calc(122px+env(safe-area-inset-bottom))]"
            role="status"
        >
            {driftError ? (
                <p class={cn("freefall-drift-summary", MESSAGE)}>
                    {driftError}
                </p>
            ) : null}
            {jumpRunError ? (
                <p
                    class={cn(
                        "jump-run-unavailable",
                        MESSAGE,
                        landingUnavailable && "automatic-run-unavailable",
                    )}
                >
                    {jumpRunError}
                </p>
            ) : null}
            {shareError ? <p class={MESSAGE}>{shareError}</p> : null}
        </div>
    );
}
