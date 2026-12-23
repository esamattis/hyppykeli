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

/** The latest METAR, or the Open-Meteo forecast when it says nothing on clouds. */
function readCloudSource() {
    const metar = METARS.value?.at(-1);
    if (metar) {
        const cavok = metar.metar.includes("CAVOK");

        const reportsClouds =
            metar.clouds.length > 0 ||
            cavok ||
            metar.cbWithoutLayer ||
            metar.phenomena.length > 0;

        if (reportsClouds) {
            return {
                name: "METAR",
                report: metar.metar,
                time: metar.time,
                phenomenon: metar.phenomena[0],
                layers: <CompactMetarClouds metar={metar} focusable={false} />,
            };
        }
    }

    const profile = getOpenMeteoCloudProfile(
        OM_DATA.value,
        DROPZONE_ELEVATION.value,
    );

    if (!profile) {
        return null;
    }

    return {
        name: "Open-Meteo",
        report: undefined,
        time: profile.time,
        phenomenon: undefined,
        layers: (
            <CompactOpenMeteoCloudLayers
                layers={profile.layers}
                focusable={false}
            />
        ),
    };
}

type CloudSource = NonNullable<ReturnType<typeof readCloudSource>>;

function CloudDetails({ source }: { source: CloudSource }) {
    const clock = source.time ? formatClock(source.time) : undefined;

    return (
        <>
            <div class="map-cloud-source text-rem-0-65 mb-1">
                <span data-tooltip={source.report}>{source.name}</span>
                <span data-tooltip={clock}>
                    <FromNow date={source.time} showClock={false} />
                </span>
            </div>
            <div class="map-cloud-layers" aria-label={t("weather.clouds")}>
                {source.layers}
            </div>
        </>
    );
}

export function MapCloudSummary() {
    const [minimized, setMinimized] = useState(false);
    const source = readCloudSource();
    if (!source) {
        return null;
    }

    const label = t(minimized ? "cloud.restore" : "cloud.minimize");
    const sizeClass = minimized ? "minimized p-0" : "px-2 py-1.5";

    const icon = source.phenomenon
        ? metarPhenomenonIcons[source.phenomenon]
        : "cloudOvercast";

    return (
        <Button
            type="button"
            class={`MapCloudSummary map-cloud-summary text-rem-0-75 font-inherit ${sizeClass}`}
            aria-label={label}
            data-tooltip={label}
            aria-expanded={!minimized}
            onClick={() => setMinimized((value) => !value)}
        >
            {minimized ? (
                <Icon name={icon} size={18} />
            ) : (
                <CloudDetails source={source} />
            )}
        </Button>
    );
}
