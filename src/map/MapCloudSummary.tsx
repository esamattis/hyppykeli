import "./MapCloudSummary.css";
import { Button } from "#app/shared/Button.tsx";
import { DROPZONE_ELEVATION } from "#app/state/query.ts";
import { FromNow } from "#app/shared/FromNow.tsx";
import { formatClock } from "#app/shared/dates.ts";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import {
    CompactMetarClouds,
    CompactOpenMeteoCloudLayers,
    metarPhenomenonIcons,
} from "#app/weather/CompactCloudLayer.tsx";
import { getOpenMeteoCloudProfile } from "#app/weather/providers/openMeteo.ts";
import { METARS, OM_DATA } from "#app/weather/state.ts";
import { useState } from "preact/hooks";

export function MapCloudSummary() {
    const [minimized, setMinimized] = useState(false);
    const metar = METARS.value?.at(-1);
    const cavok = metar?.metar.includes("CAVOK");
    const hasMetarClouds = Boolean(
        metar &&
        (metar.clouds.length ||
            cavok ||
            metar.cbWithoutLayer ||
            metar.phenomena.length),
    );
    const profile = hasMetarClouds
        ? null
        : getOpenMeteoCloudProfile(OM_DATA.value, DROPZONE_ELEVATION.value);
    if (!hasMetarClouds && !profile) return null;
    const time = hasMetarClouds ? metar?.time : profile?.time;
    const label = t(minimized ? "cloud.restore" : "cloud.minimize");

    return (
        <Button
            type="button"
            class={`MapCloudSummary map-cloud-summary text-rem-0-75 font-inherit ${minimized ? "minimized p-0" : "px-2 py-1.5"}`}
            aria-label={label}
            data-tooltip={label}
            aria-expanded={!minimized}
            onClick={() => setMinimized((value) => !value)}
        >
            {minimized ? (
                <Icon
                    name={
                        metar?.phenomena[0]
                            ? metarPhenomenonIcons[metar.phenomena[0]]
                            : "cloudOvercast"
                    }
                    size={18}
                />
            ) : (
                <>
                    <div class="map-cloud-source text-rem-0-65 mb-1">
                        <span
                            data-tooltip={
                                hasMetarClouds ? metar?.metar : undefined
                            }
                        >
                            {hasMetarClouds ? "METAR" : "Open-Meteo"}
                        </span>
                        <span
                            data-tooltip={time ? formatClock(time) : undefined}
                        >
                            <FromNow date={time} showClock={false} />
                        </span>
                    </div>
                    <div
                        class="map-cloud-layers"
                        aria-label={t("weather.clouds")}
                    >
                        {hasMetarClouds && metar ? (
                            <CompactMetarClouds
                                metar={metar}
                                focusable={false}
                            />
                        ) : (
                            <CompactOpenMeteoCloudLayers
                                layers={profile?.layers ?? []}
                                focusable={false}
                            />
                        )}
                    </div>
                </>
            )}
        </Button>
    );
}
