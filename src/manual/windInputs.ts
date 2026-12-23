import { getMapWindData } from "#app/map/windData.ts";
import type { ManualUpperWindInput } from "#app/manual/overrides.ts";

export function currentUpperWinds(now?: number): ManualUpperWindInput[] {
    return getMapWindData(now).upperWindInputs;
}

export function serializeUpperWinds(winds: ManualUpperWindInput[]) {
    return winds
        .map(
            ({ speed, direction, height }) =>
                `${speed.trim()},${direction.trim()},${height.trim()}`,
        )
        .join(";");
}

export function currentUpperWindsFromForecast(): ManualUpperWindInput[] {
    return getMapWindData(undefined, false).upperWindInputs;
}
