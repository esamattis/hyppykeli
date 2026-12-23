import "./LazyDropzoneMap.css";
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
            class="LazyDropzoneMap p-panel"
            aria-label={t("map.region")}
            aria-busy={!failed}
        >
            <div class="card-heading">
                <h2>{t("map.title")}</h2>
            </div>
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
