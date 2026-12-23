import "./MapCompass.css";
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
            class={`MapCompass map-compass${minimized ? " minimized text-rem-0-75" : ""}`}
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
                        class="map-compass-gust px-3 py-2"
                        aria-label={t("weather.groundGust")}
                    >
                        <div class="map-compass-gust-label text-rem-0-5 font-heading mb-1">
                            {t("weather.groundGust")}
                        </div>
                        <GustReading />
                        <div class="map-compass-gust-age text-rem-0-5 font-heading mt-1">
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
