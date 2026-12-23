import {
    DEFAULT_WINGSUIT_GLIDE_RATIO,
    DEFAULT_WINGSUIT_DESCENT_RATE_MPS,
} from "#app/map/wingsuit.ts";
import { writeMapQuery } from "#app/map/mapQuery.ts";
import {
    DEFAULT_CANOPY_DESCENT_RATE_MPS,
    DEFAULT_CANOPY_GLIDE_RATIO,
} from "#app/map/canopy.ts";

const DEFAULT_JUMP_RUN_SPEED_KMH = 157;
const DEFAULT_EXIT_SEPARATION_SECONDS = 5;

/**
 * Hidden query parameters for the map. The exit height has no dropzone
 * parameter of its own, so it is passed on as jump run settings.
 */
export function MapRunSettingsInputs({
    direction,
    exitHeight,
}: {
    direction: string;
    exitHeight: string;
}) {
    const params = writeMapQuery("map_run_settings", {
        direction: Number(direction || 0),
        speedKmh: DEFAULT_JUMP_RUN_SPEED_KMH,
        separationSeconds: DEFAULT_EXIT_SEPARATION_SECONDS,
        exitHeight: Number(exitHeight),
        wingsuitGlideRatio: DEFAULT_WINGSUIT_GLIDE_RATIO,
        wingsuitDescentRateMps: DEFAULT_WINGSUIT_DESCENT_RATE_MPS,
        canopyGlideRatio: DEFAULT_CANOPY_GLIDE_RATIO,
        canopyDescentRateMps: DEFAULT_CANOPY_DESCENT_RATE_MPS,
    });

    return (
        <>
            {Object.entries(params).map(([name, value]) => (
                <input type="hidden" name={name} value={value} />
            ))}
        </>
    );
}
