import { removeNullish } from "#app/shared/values.ts";
import { computed, signal } from "@preact/signals";

export type QueryParams = {
    /** The view opened in the bottom bar on mobile. */
    view?: string;
    map_satellite?: string;
    map_zoom?: string;
    map_center_lat?: string;
    map_center_lon?: string;
    map_full_window?: string;
    map_wind?: string;
    map_run_start_lat?: string;
    map_run_start_lon?: string;
    map_run_automatic?: string;
    /** Semicolon-separated speed in km/h, opening height in metres above DZ. */
    map_jumpers?: string;
    map_next_jumper_speed?: string;
    map_next_jumper_opening_height?: string;
    map_run_direction?: string;
    /** Aircraft true airspeed in km/h. */
    map_run_speed?: string;
    /** Exit separation in seconds. */
    map_run_separation?: string;
    /** Exit height in metres above the dropzone. */
    map_run_exit_height?: string;
    /** Still-air canopy glide ratio (horizontal distance / height lost). */
    map_canopy_glide_ratio?: string;
    /** Still-air wingsuit glide ratio. */
    map_wingsuit_glide_ratio?: string;
    /** Wingsuit vertical descent speed in metres per second. */
    map_wingsuit_descent_rate?: string;
    /** Canopy vertical descent speed in metres per second. */
    map_canopy_descent_rate?: string;
    MANUAL_ground_obs?: string;
    MANUAL_metar?: string;
    MANUAL_upper_winds?: string;
    __gusts?: string;
    __speeds?: string;
    __directions?: string;
    fmisid?: string;
    roadsid?: string;
    icaocode?: string;
    lat?: string;
    lon?: string;
    elevation?: string;
    default_jump_run_direction?: string;
    default_jump_group_count?: string;
    name?: string;
    save?: string;
};

/** Current URLSearchParams (query string) in the location bar */
export const QUERY_PARAMS = signal<QueryParams>(
    Object.fromEntries(new URLSearchParams(location.search)),
);

/**
 * Update the query string in the url bar and update the global QUERY_PARAMS signal.
 * @param options.mode defaults to "merge"
 */
export function navigateQs(
    params: QueryParams,
    options?: { mode?: "merge" | "replace"; replace?: boolean },
) {
    if (!options?.mode || options?.mode === "merge") {
        QUERY_PARAMS.value = {
            ...QUERY_PARAMS.value,
            ...params,
        };
    } else {
        QUERY_PARAMS.value = params;
    }

    const qs = new URLSearchParams(removeNullish(QUERY_PARAMS.value));

    if (options?.replace) {
        history.replaceState(null, "", `?${qs}`);
    } else {
        history.pushState(null, "", `?${qs}`);
    }
}

/** Get query string for for <a href> rendering */
export function getQs(params?: QueryParams, mode?: "merge" | "replace") {
    let query;

    if (!mode || mode === "merge") {
        query = {
            ...QUERY_PARAMS.value,
            ...params,
        };
    } else {
        query = params;
    }

    return "?" + new URLSearchParams(removeNullish(query)).toString();
}

/** Dropzone elevation above sea level, in metres. FMI WFS supplies no elevation. */
export const DROPZONE_ELEVATION = computed(() => {
    const value = Number(QUERY_PARAMS.value.elevation);
    return Number.isFinite(value) && value >= 0 && value <= 4200 ? value : 0;
});
