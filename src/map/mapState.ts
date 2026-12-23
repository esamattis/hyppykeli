import { QUERY_PARAMS, navigateQs } from "#app/state/query.ts";
import { FREEFALL_EXIT } from "#app/map/freefall.ts";
import { computed } from "@preact/signals";
import {
    mapQueryKeys,
    readMapQuery,
    writeMapQuery,
} from "#app/map/mapQuery.ts";
import { useMemo } from "preact/hooks";
import { z } from "zod/mini";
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
            ) {
                return value;
            }

            previous = texts;
            value = fallback;
            if (texts.some((text) => text !== undefined)) {
                const parsed = readMapQuery(params, key, fallback);
                if (parsed !== undefined && valid(parsed)) {
                    value = parsed;
                }
            }

            return value;
        });
    }, [key]);

    return [
        state.value,
        (update) => {
            const next = isUpdater(update) ? update(state.peek()) : update;

            navigateQs(writeMapQuery(key, next), { replace: true });
        },
    ];
}

function isUpdater<T>(
    update: T | ((current: T) => T),
): update is (current: T) => T {
    return typeof update === "function";
}

// Zod numbers are finite: NaN and infinities are rejected.
const jumperSchema = z.object({
    speedKmh: z.number().check(z.positive()),
    openingHeight: z.number().check(z.nonnegative()),
}) satisfies z.ZodMiniType<JumpRunJumper>;

// Nearest-level winds support altitudes outside the forecast range.
// Keep shared settings independent of the current forecast heights.
const jumpRunSettingsSchema = z.object({
    direction: z.number().check(z.minimum(0), z.maximum(360)),
    speedKmh: z.number().check(z.positive()),
    separationSeconds: z.number().check(z.nonnegative()),
    exitHeight: z.number().check(z.positive()),
    wingsuitGlideRatio: z.number().check(z.positive()),
    wingsuitDescentRateMps: z.number().check(z.positive()),
    canopyGlideRatio: z.number().check(z.positive()),
    canopyDescentRateMps: z.number().check(z.positive()),
}) satisfies z.ZodMiniType<JumpRunSettings>;

export const isFiniteNumber = (value: number) =>
    typeof value === "number" && Number.isFinite(value);

export const isValidJumper = (value: JumpRunJumper) =>
    jumperSchema.safeParse(value).success;

export const isValidJumpRunSettings = (value: JumpRunSettings) =>
    jumpRunSettingsSchema.safeParse(value).success;

/** Read the selected jump-run exit height above the dropzone, in metres. */
export function getJumpRunExitHeight() {
    const height = Number(QUERY_PARAMS.value.map_run_exit_height);
    return isFiniteNumber(height) && height > 0 ? height : FREEFALL_EXIT;
}
