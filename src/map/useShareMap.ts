import { t } from "#app/i18n/index.ts";
import { getQs } from "#app/state/query.ts";
import { useState } from "preact/hooks";

/** Share a link that opens the current map in the full window. */
export function useShareMap() {
    const [shareError, setShareError] = useState("");

    const share = async () => {
        setShareError("");
        const url = new URL(location.href);
        url.search = getQs({ map_full_window: "true" });
        try {
            await navigator.share({ url: url.href });
        } catch (error) {
            const cancelledByUser =
                error instanceof DOMException && error.name === "AbortError";

            if (!cancelledByUser) {
                console.warn("Sharing the map failed", error);
                setShareError(t("map.shareFailed"));
            }
        }
    };

    return { share, shareError };
}
