import { cn } from "#app/shared/cn.ts";
import { Button } from "#app/shared/Button.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { FromNow } from "#app/shared/FromNow.tsx";
import { t } from "#app/i18n/index.ts";
import { Compass } from "#app/weather/Compass.tsx";
import { GustReading } from "#app/weather/GustReading.tsx";
import { LATEST_OBSERVATION } from "#app/weather/state.ts";
import { useState } from "preact/hooks";

export function MapCompass() {
    const [minimized, setMinimized] = useState(false);
    const label = t(minimized ? "compass.restore" : "compass.minimize");
    return (
        <Button
            type="button"
            class={cn(
                "MapCompass map-compass absolute right-3 bottom-[calc(--spacing(7)+env(safe-area-inset-bottom))] z-700 hidden p-0 text-text shadow-floating",
                "map-busy:invisible map-overlays:grid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary",
                minimized
                    ? "minimized size-9 place-items-center bg-map-control text-xs hover:bg-map-control-hover"
                    : "w-[min(240px,35cqh)] rounded-panel bg-surface hover:bg-surface",
            )}
            aria-label={label}
            data-tooltip={label}
            aria-expanded={!minimized}
            onClick={() => setMinimized((value) => !value)}
        >
            {minimized ? (
                <Icon name="compass" size={18} />
            ) : (
                <>
                    <div
                        class="map-compass-gust absolute right-0 bottom-[calc(100%+--spacing(2))] hidden rounded-panel border border-border bg-surface px-3 py-2 shadow-floating map-tall:block map-landscape:right-[calc(100%+--spacing(2))] map-landscape:bottom-0 map-landscape:block"
                        aria-label={t("weather.groundGust")}
                    >
                        <div class="map-compass-gust-label mb-1 text-3xs leading-[1.1] font-heading whitespace-nowrap">
                            {t("weather.groundGust")}
                        </div>
                        <GustReading />
                        <div class="map-compass-gust-age mt-1 text-3xs leading-[1.1] font-heading whitespace-nowrap">
                            <FromNow
                                date={LATEST_OBSERVATION.value?.time}
                                showClock={false}
                            />
                        </div>
                    </div>
                    <Compass id="map-compass" showControls={false} />
                </>
            )}
        </Button>
    );
}
