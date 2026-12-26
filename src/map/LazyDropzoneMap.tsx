import { cn } from "#app/shared/cn.ts";
import { CardHeading } from "#app/shared/CardHeading.tsx";
import { mapSectionClass } from "#app/map/mapSection.ts";
import { IS_MOBILE } from "#app/state/mobileView.ts";
import { Button } from "#app/shared/Button.tsx";
import { t } from "#app/i18n/index.ts";
import { useEffect, useState } from "preact/hooks";

// Keep the map's module tree out of the initial weather render. Vite loads the
// stylesheets of the split chunk first, so Leaflet measures a styled map.
export function LazyDropzoneMap() {
    const [mapModule, setMapModule] = useState<
        typeof import("#app/map/DropzoneMap.tsx") | null
    >(null);

    const [failed, setFailed] = useState(false);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let active = true;
        setFailed(false);

        async function load() {
            try {
                // Await here: Vite wraps an attached .then() into its preload
                // step, whose stylesheet errors the handler would not see.
                const module = await import("#app/map/DropzoneMap.tsx");
                if (active) {
                    setMapModule(module);
                }
            } catch (error) {
                console.error("Loading the dropzone map failed", error);
                if (active) {
                    setFailed(true);
                }
            }
        }

        void load();
        return () => {
            active = false;
        };
    }, [attempt]);

    if (mapModule) {
        return <mapModule.DropzoneMap />;
    }

    return (
        <section
            id="dropzone-map"
            class={cn(
                "LazyDropzoneMap",
                mapSectionClass(),
                IS_MOBILE.value ? "p-3" : "min-h-[560px]",
            )}
            aria-label={t("map.region")}
            aria-busy={!failed}
        >
            <CardHeading>
                <h2 class="m-0">{t("map.title")}</h2>
            </CardHeading>
            <p aria-live="polite">
                {t(failed ? "common.error" : "map.loading")}
            </p>
            {failed && (
                <Button type="button" onClick={() => setAttempt(attempt + 1)}>
                    {t("common.retry")}
                </Button>
            )}
        </section>
    );
}
