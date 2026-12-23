import { cn } from "#app/shared/cn.ts";
import { CloudCoverIcon, Icon } from "#app/shared/icons.tsx";
import { formatExactAltitude } from "#app/weather/altitudes.ts";
import { t } from "#app/i18n/index.ts";
import { formatCloudBase } from "#app/weather/calculations.ts";
import { cloudTypes } from "#app/weather/cloudTypes.ts";
import type {
    OpenMeteoCloudProfile,
    MetarData,
    CloudLayer,
    MetarPhenomenon,
} from "#app/weather/types.ts";
import type { IconProps } from "#app/shared/icons.tsx";

const LAYER =
    "map-cloud-layer flex shrink-0 items-center gap-1.5 whitespace-nowrap";

/** The cloud part of a METAR: CAVOK, layers or a clear sky symbol. */
function CompactMetarSky({
    metar,
    focusable,
}: {
    metar: MetarData;
    focusable: boolean;
}) {
    const cavok = !metar.clouds.length && metar.metar.includes("CAVOK");
    if (cavok) {
        return <CompactCavok focusable={focusable} />;
    }

    const clouds = metar.clouds.filter(
        (cloud) => !["NCD", "NSC", "SKC", "CLR"].includes(cloud.amount),
    );

    const hasWeather = Boolean(
        clouds.length || metar.phenomena.length || metar.cbWithoutLayer,
    );
    if (hasWeather) {
        return <CompactCloudLayers clouds={clouds} focusable={focusable} />;
    }

    const noSignificantClouds = metar.clouds.some(
        (cloud) => cloud.amount === "NSC",
    );

    const label = t(noSignificantClouds ? "cloud.noSignificant" : "cloud.none");

    return (
        <div
            class={cn("CompactMetarClouds cloud-clear", LAYER)}
            tabindex={focusable ? 0 : undefined}
            data-tooltip={label}
        >
            <Icon
                name={noSignificantClouds ? "cloudNsc" : "cloudClear"}
                size={20}
                label={label}
            />
        </div>
    );
}

export function CompactMetarClouds({
    metar,
    focusable = true,
}: {
    metar: MetarData;
    focusable?: boolean;
}) {
    return (
        <>
            <CompactMetarSky metar={metar} focusable={focusable} />
            <CompactMetarWeather
                phenomena={metar.phenomena}
                focusable={focusable}
            />
            {metar.cbWithoutLayer ? (
                <CompactUnknownCumulonimbus focusable={focusable} />
            ) : null}
        </>
    );
}

/** Layers without a known base sort last. */
function sortableBase({ base }: CloudLayer) {
    return Number.isFinite(base) ? base : Infinity;
}

export function CompactCloudLayers({
    clouds,
    focusable = true,
}: {
    clouds: CloudLayer[];
    focusable?: boolean;
}) {
    return (
        <>
            {clouds
                .toSorted((a, b) => sortableBase(a) - sortableBase(b))
                .map((cloud) => (
                    <CompactCloudLayer cloud={cloud} focusable={focusable} />
                ))}
        </>
    );
}

export const metarPhenomenonIcons: Record<MetarPhenomenon, IconProps["name"]> =
    {
        thunderstorm: "storm",
        freezing: "freezing",
        rain: "cloudRain",
        snow: "cloudSnow",
        hail: "cloudHail",
        icePellets: "cloudIcePellets",
        fog: "cloudFog",
        mist: "cloudMist",
    };

export function CompactMetarWeather({
    phenomena,
    focusable = true,
}: {
    phenomena: MetarPhenomenon[];
    focusable?: boolean;
}) {
    return (
        <>
            {phenomena.map((phenomenon) => (
                <CompactMetarPhenomenon
                    phenomenon={phenomenon}
                    focusable={focusable}
                />
            ))}
        </>
    );
}

function CompactMetarPhenomenon({
    phenomenon,
    focusable,
}: {
    phenomenon: MetarPhenomenon;
    focusable: boolean;
}) {
    const label = t(`weather.${phenomenon}`);
    return (
        <div
            class={cn(`CompactMetarPhenomenon cloud-${phenomenon}`, LAYER)}
            tabindex={focusable ? 0 : undefined}
            data-tooltip={
                phenomenon === "fog" ? t("weather.fogTooltip") : label
            }
        >
            <Icon
                name={metarPhenomenonIcons[phenomenon]}
                size={24}
                label={label}
            />
        </div>
    );
}

export function CompactUnknownCumulonimbus({
    focusable = true,
}: {
    focusable?: boolean;
}) {
    const label = t("cloud.cumulonimbus");
    return (
        <div
            class={cn("CompactUnknownCumulonimbus cloud-layer", LAYER)}
            tabindex={focusable ? 0 : undefined}
            role="img"
            aria-label={label}
            data-tooltip={`${label} · ${t("cloud.cumulonimbusDescription")} ${t("cloud.cumulonimbusUnknown")}`}
        >
            <Icon name="lightning" size={20} />
            <Icon name="lightning" size={20} />
        </div>
    );
}

export function CompactOpenMeteoCloudLayers({
    layers,
    focusable = true,
}: {
    layers: OpenMeteoCloudProfile["layers"];
    focusable?: boolean;
}) {
    return (
        <>
            {layers
                .filter((layer) => layer.cover > 0)
                .toSorted((a, b) => a.height - b.height)
                .map((layer) => (
                    <CompactOpenMeteoCloudLayer
                        layer={layer}
                        focusable={focusable}
                    />
                ))}
        </>
    );
}

export function CompactCavok({ focusable = true }: { focusable?: boolean }) {
    return (
        <div
            class={cn("CompactCavok cloud-clear", LAYER)}
            tabindex={focusable ? 0 : undefined}
            data-tooltip={t("cloud.cavokMessage")}
        >
            <Icon name="cloudNsc" size={20} label={t("cloud.cavok")} />
            <span>CAVOK</span>
        </div>
    );
}

function cloudTooltip(cloud: CloudLayer, label: string, hasBase: boolean) {
    if (!hasBase) {
        return label;
    }

    const baseLabel = t(
        cloud.amount === "VV" ? "cloud.verticalVisibility" : "cloud.base",
    );

    return `${label} · ${baseLabel}: ${cloud.base} ${cloud.unit}`;
}

export function CompactCloudLayer({
    cloud,
    focusable = true,
}: {
    cloud: CloudLayer;
    focusable?: boolean;
}) {
    const type = cloudTypes()[cloud.amount];

    const label =
        type?.label ??
        (cloud.cumulonimbus ? t("cloud.cumulonimbus") : cloud.amount);

    const hasBase =
        Number.isFinite(cloud.base) && !["NCD", "NSC"].includes(cloud.amount);

    const coverIcon = (
        <Icon
            class={cn(cloud.cumulonimbus && "absolute top-0 left-0 z-1")}
            name={type?.icon ?? "cloudOvercast"}
            size={20}
            label={label}
        />
    );

    return (
        <div
            class={cn("CompactCloudLayer cloud-layer", LAYER)}
            tabindex={focusable ? 0 : undefined}
            data-tooltip={cloudTooltip(cloud, label, hasBase)}
        >
            {cloud.cumulonimbus ? (
                <span class="cloud-storm-icon relative isolate inline-block h-6 w-[30px] shrink-0">
                    {coverIcon}
                    <Icon
                        name="lightning"
                        size={18}
                        class="cloud-lightning absolute -right-0.5 -bottom-0.5 z-0"
                        label={t("cloud.cumulonimbus")}
                    />
                </span>
            ) : (
                coverIcon
            )}
            {hasBase ? (
                <span class="map-cloud-height tabular-nums">
                    {formatCloudBase(cloud.base, cloud.unit, {
                        approximate: true,
                    }).replace(/^≈ /, "")}
                </span>
            ) : null}
        </div>
    );
}

export function CompactOpenMeteoCloudLayer({
    layer,
    focusable = true,
}: {
    layer: OpenMeteoCloudProfile["layers"][number];
    focusable?: boolean;
}) {
    const tooltip = `${layer.cover.toFixed(0)} % · ${layer.pressure} hPa · ${formatExactAltitude(layer.height)}`;
    return (
        <div
            class={cn(
                "CompactOpenMeteoCloudLayer cloud-layer cloud-profile-layer",
                LAYER,
            )}
            tabindex={focusable ? 0 : undefined}
            data-tooltip={tooltip}
        >
            <CloudCoverIcon percentage={layer.cover} size={24} />
            <span class="cloud-cover flex flex-col items-start gap-0.5 leading-none">
                <span class="cloud-cover-percentage font-sans text-3xs leading-[1.1] font-semibold text-muted tabular-nums wind-barb-large:text-2xs">
                    {layer.cover.toFixed(0)}%
                </span>
                <span class="map-cloud-height tabular-nums">
                    {formatCloudBase(Math.round(layer.height / 100) * 100, "m")}
                </span>
            </span>
        </div>
    );
}
