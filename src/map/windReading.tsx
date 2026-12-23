import { Icon, WindArrow } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import type { MapWindLevel } from "#app/map/types.ts";

/** Texts and icon for one wind level, including missing and calm winds. */
export function windReading(wind: MapWindLevel) {
    const validSpeed =
        wind.speed !== null && Number.isFinite(wind.speed) && wind.speed >= 0;

    const validDirection =
        wind.direction !== null && Number.isFinite(wind.direction);

    const direction = validDirection
        ? ((wind.direction ?? 0) + 360) % 360
        : null;

    const speedLabel = validSpeed
        ? `${Math.round(wind.speed ?? 0)} m/s`
        : t("common.noData");

    const text =
        validSpeed && direction !== null
            ? `${speedLabel} ${Math.round(direction) % 360}°`
            : speedLabel;

    const graphic = windGraphic(
        wind,
        validSpeed ? speedLabel : null,
        direction,
    );

    return { text, speedLabel, graphic };
}

/** @param speedLabel Null when the speed is missing or invalid. */
function windGraphic(
    wind: MapWindLevel,
    speedLabel: string | null,
    direction: number | null,
) {
    if (speedLabel !== null && wind.speed === 0) {
        return (
            <Icon
                name="calm"
                size={20}
                label={t("map.windLabelCalm", wind.label)}
            />
        );
    }

    if (speedLabel !== null && direction !== null) {
        return (
            <WindArrow
                direction={direction}
                size={20}
                label={t("map.windLabel", wind.label, speedLabel, direction)}
            />
        );
    }

    return (
        <Icon
            name="missing"
            size={20}
            label={t("map.windLabelMissing", wind.label)}
        />
    );
}
