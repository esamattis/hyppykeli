import { getFreefallDrift, getWindLevelsInRange } from "#app/map/freefall.ts";
import { getJumpRunExitHeight } from "#app/map/mapState.ts";
import { parseUpperWinds } from "#app/manual/overrides.ts";
import { DROPZONE_ELEVATION, QUERY_PARAMS } from "#app/state/query.ts";
import {
    formatExactAltitude,
    formatForecastAltitude,
} from "#app/weather/altitudes.ts";
import { t } from "#app/i18n/index.ts";
import { forecastTime } from "#app/weather/providers/openMeteo.ts";
import {
    OBSERVATIONS,
    METAR_OBSERVATION,
    OPEN_METEO_CURRENT,
    OM_DATA,
} from "#app/weather/state.ts";
import { hasValidAverageWindData } from "#app/weather/calculations.ts";

import { WIND_LEVELS } from "#app/weather/windLevels.ts";
import type { WeatherData } from "#app/weather/types.ts";
import type { ManualUpperWindInput } from "#app/manual/overrides.ts";
import type {
    MapAltitudeWindLevel,
    SelectableMapWindLevel,
} from "#app/map/types.ts";

const MAX_GROUND_WIND_AGE_MS = 60 * 60 * 1000;

export function getMapWindData(
    now: number = Date.now(),
    useManual: boolean = true,
) {
    const data = OM_DATA.value;
    const index =
        data?.hourly.time.findIndex((time) => {
            const start = forecastTime(time, data.utc_offset_seconds).getTime();
            return start <= now && now < start + 60 * 60 * 1000;
        }) ?? -1;
    const time = index >= 0 ? data?.hourly.time[index] : undefined;
    const usableGround = (weather: WeatherData | undefined) =>
        Boolean(
            weather &&
            Number.isFinite(weather.time.getTime()) &&
            // The map clock ticks once per minute; new observations may be newer.
            now - weather.time.getTime() >= -60_000 &&
            now - weather.time.getTime() <= MAX_GROUND_WIND_AGE_MS &&
            (hasValidAverageWindData(weather) || weather.speed === 0),
        );
    const observation = OBSERVATIONS.value
        .filter(
            (obs) =>
                obs.source === "fmi" ||
                obs.source === "roads" ||
                obs.source === "mock",
        )
        .filter(usableGround)
        .reduce(
            (latest, obs) => (!latest || obs.time > latest.time ? obs : latest),
            undefined as WeatherData | undefined,
        );
    const ground = [
        observation,
        METAR_OBSERVATION.value,
        OPEN_METEO_CURRENT.value,
    ].find(usableGround);
    const overrides = useManual
        ? parseUpperWinds(QUERY_PARAMS.value.MANUAL_upper_winds)
        : undefined;
    const elevation = DROPZONE_ELEVATION.value;
    const customHeights = overrides?.some((wind) => wind.height);
    const terrain = Math.max(elevation, data?.elevation ?? 0);
    const upperWindInputs: ManualUpperWindInput[] = [];
    const altitudeWinds: MapAltitudeWindLevel[] = WIND_LEVELS.flatMap(
        ({ level }, row) => {
            const override = overrides?.[row];
            const enteredHeight = override?.height;
            const forecastAltitude =
                index >= 0
                    ? data?.hourly[`geopotential_height_${level}hPa`]?.[index]
                    : undefined;
            const height = enteredHeight
                ? Number(enteredHeight)
                : typeof forecastAltitude === "number" &&
                    Number.isFinite(forecastAltitude)
                  ? forecastAltitude - elevation
                  : NaN;
            const speed = override?.speed
                ? Number(override.speed)
                : index >= 0
                  ? (data?.hourly[`windspeed_${level}hPa`][index] ?? null)
                  : null;
            const direction = override?.direction
                ? Number(override.direction)
                : index >= 0
                  ? (data?.hourly[`winddirection_${level}hPa`][index] ?? null)
                  : null;
            const belowGround =
                Number.isFinite(height) &&
                (height <= 0 ||
                    (!enteredHeight && (forecastAltitude ?? 0) < terrain));
            // Show below-DZ heights, but do not capture a pressure surface that
            // is above the DZ yet buried below the forecast model's terrain.
            const unavailable = belowGround && height > 0;
            upperWindInputs.push({
                pressure: level,
                height:
                    Number.isFinite(height) && !unavailable
                        ? height.toString()
                        : "",
                speed: !unavailable ? (speed?.toString() ?? "") : "",
                direction: !unavailable ? (direction?.toString() ?? "") : "",
            });
            // Never use a pressure surface at/below the DZ or below model terrain.
            if (belowGround) return [];
            return [
                {
                    id: level,
                    height,
                    label: Number.isFinite(height)
                        ? enteredHeight
                            ? formatExactAltitude(height)
                            : `≈ ${formatForecastAltitude(height)}`
                        : `${level} hPa`,
                    altitudeTooltip: Number.isFinite(height)
                        ? `${level} hPa · ${formatExactAltitude(height)} ${t("map.aboveGround")}`
                        : undefined,
                    speed,
                    direction,
                },
            ];
        },
    );
    if (customHeights) altitudeWinds.sort((a, b) => b.height - a.height);
    // Missing heights cannot be replaced with nominal heights or silently skipped.
    const hasHeights = altitudeWinds.every(
        (wind, i) =>
            Number.isFinite(wind.height) &&
            (i === 0 || wind.height < (altitudeWinds[i - 1]?.height ?? 0)),
    );
    const profile = hasHeights ? altitudeWinds : [];
    const freefallWinds = profile;
    const exitHeight = getJumpRunExitHeight();
    const averageWind = averageFreeFallWind(freefallWinds, exitHeight);
    const winds: SelectableMapWindLevel[] = [
        averageWind,
        ...altitudeWinds,
        {
            id: "ground",
            label: t("map.ground"),
            speed: ground?.speed ?? null,
            direction: ground?.direction ?? null,
        },
    ];

    const canopyWinds = hasHeights
        ? [
              ...profile,
              {
                  height: 0,
                  label: t("map.ground"),
                  speed: ground?.speed ?? null,
                  direction: ground?.direction ?? null,
              },
          ]
        : [];
    return {
        data,
        time,
        upperWindInputs,
        winds,
        averageWind,
        ground,
        freefallWinds,
        canopyWinds,
    };
}

function averageFreeFallWind(
    winds: MapAltitudeWindLevel[],
    exitHeight: number,
): SelectableMapWindLevel {
    const bottom = 1000;
    const usedHeights = new Set(
        getWindLevelsInRange(winds, bottom, exitHeight).map(
            (wind) => wind.height,
        ),
    );
    const pressureLevels = winds
        .filter((wind) => usedHeights.has(wind.height))
        .map((wind) => `${wind.id} hPa · ${formatExactAltitude(wind.height)}`);
    const average = {
        id: "average",
        label: `≈ ${exitHeight}-${bottom} m`,
        altitudeTooltip: [
            `${formatExactAltitude(exitHeight)}–${formatExactAltitude(bottom)} ${t("map.aboveGround")}`,
            ...pressureLevels,
        ].join("\n"),
        speed: null as number | null,
        direction: null as number | null,
    };
    // Constant descent speed makes drift / elapsed time the height-weighted
    // wind vector over precisely the selected altitude range.
    const descentSpeed = 50;
    const drift = getFreefallDrift(
        winds,
        exitHeight,
        descentSpeed * 3.6,
        bottom,
    )?.at(-1);
    if (!drift) return average;
    const seconds = (exitHeight - bottom) / descentSpeed;
    const east = drift.east / seconds;
    const north = drift.north / seconds;
    average.speed = Math.hypot(east, north);
    average.direction =
        average.speed > 1e-10
            ? ((Math.atan2(-east, -north) * 180) / Math.PI + 360) % 360
            : null;
    return average;
}
