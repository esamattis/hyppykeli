import { cx } from "#app/shared/cx.ts";

/** Errors shown over the embedded map; the full window lists them elsewhere. */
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
        <div class="map-errors text-rem-0-75" role="status">
            {driftError ? (
                <p class="freefall-drift-summary">{driftError}</p>
            ) : null}
            {jumpRunError ? (
                <p
                    class={cx(
                        "jump-run-unavailable",
                        landingUnavailable && "automatic-run-unavailable",
                    )}
                >
                    {jumpRunError}
                </p>
            ) : null}
            {shareError ? <p>{shareError}</p> : null}
        </div>
    );
}
