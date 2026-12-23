import { QUERY_PARAMS, navigateQs } from "#app/state/query.ts";
import { FREEFALL_EXIT } from "#app/map/freefall.ts";
import { computed } from "@preact/signals";
import {
    mapQueryKeys,
    readMapQuery,
    writeMapQuery,
} from "#app/map/mapQuery.ts";
import { useMemo } from "preact/hooks";
import type { JumpRunJumper, JumpRunSettings } from "#app/map/types.ts";
import type { MapStateKey, MapStateValues } from "#app/map/mapQuery.ts";

/**
 * Query-backed map state, with the same setter interface as useState.
 * Keep decoded objects stable when unrelated query parameters change.
 */
export function useMapState<K extends MapStateKey>(
    key: K,
    fallback: MapStateValues[K],
    valid: (value: MapStateValues[K]) => boolean,
): [
    MapStateValues[K],
    (
        value:
            | MapStateValues[K]
            | ((current: MapStateValues[K]) => MapStateValues[K]),
    ) => void,
] {
    const state = useMemo(() => {
        let previous: (string | undefined)[] | undefined;
        let value = fallback;
        return computed(() => {
            const params = QUERY_PARAMS.value;
            const texts = mapQueryKeys(key).map((field) => params[field]);
            if (
                previous &&
                texts.every((text, index) => text === previous?.[index])
            )
                return value;
            previous = texts;
            value = fallback;
            if (texts.some((value) => value !== undefined)) {
                const parsed = readMapQuery(params, key, fallback);
                if (parsed !== undefined && valid(parsed)) value = parsed;
            }
            return value;
        });
    }, [key]);
    return [
        state.value,
        (update) => {
            const value =
                typeof update === "function"
                    ? (
                          update as (
                              current: MapStateValues[K],
                          ) => MapStateValues[K]
                      )(state.peek())
                    : update;
            navigateQs(writeMapQuery(key, value), { replace: true });
        },
    ];
}

export const isFiniteNumber = (value: number) =>
    typeof value === "number" && Number.isFinite(value);
export const isValidJumper = (value: JumpRunJumper) =>
    !!value &&
    isFiniteNumber(value.speedKmh) &&
    value.speedKmh > 0 &&
    isFiniteNumber(value.openingHeight) &&
    value.openingHeight >= 0;
// Nearest-level winds support altitudes outside the forecast range.
// Keep shared settings independent of the current forecast heights.
export const isValidJumpRunSettings = (value: JumpRunSettings) =>
    !!value &&
    isFiniteNumber(value.direction) &&
    value.direction >= 0 &&
    value.direction <= 360 &&
    isFiniteNumber(value.speedKmh) &&
    value.speedKmh > 0 &&
    isFiniteNumber(value.separationSeconds) &&
    value.separationSeconds >= 0 &&
    isFiniteNumber(value.exitHeight) &&
    value.exitHeight > 0 &&
    isFiniteNumber(value.wingsuitGlideRatio) &&
    value.wingsuitGlideRatio > 0 &&
    isFiniteNumber(value.wingsuitDescentRateMps) &&
    value.wingsuitDescentRateMps > 0 &&
    isFiniteNumber(value.canopyGlideRatio) &&
    value.canopyGlideRatio > 0 &&
    isFiniteNumber(value.canopyDescentRateMps) &&
    value.canopyDescentRateMps > 0;

/** Read the selected jump-run exit height above the dropzone, in metres. */
export function getJumpRunExitHeight() {
    const height = Number(QUERY_PARAMS.value.map_run_exit_height);
    return isFiniteNumber(height) && height > 0 ? height : FREEFALL_EXIT;
}
