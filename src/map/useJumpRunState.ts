import {
    DEFAULT_CANOPY_DESCENT_RATE_MPS,
    DEFAULT_CANOPY_GLIDE_RATIO,
} from "#app/map/canopy.ts";
import {
    isValidJumper,
    isValidJumpRunSettings,
    useMapState,
} from "#app/map/mapState.ts";
import {
    DEFAULT_WINGSUIT_DESCENT_RATE_MPS,
    DEFAULT_WINGSUIT_GLIDE_RATIO,
} from "#app/map/wingsuit.ts";
import { isValidPosition } from "#app/shared/coordinates.ts";
import { QUERY_PARAMS } from "#app/state/query.ts";
import type { JumpRunJumper } from "#app/map/types.ts";

export const DEFAULT_JUMPER: Readonly<JumpRunJumper> = {
    speedKmh: 180,
    openingHeight: 800,
};

export type JumpRunState = ReturnType<typeof useJumpRunState>;

/** The query-backed jump run and the dropzone's defaults for a new one. */
export function useJumpRunState() {
    const [jumpRunStart, setJumpRunStart] = useMapState(
        "map_run_start",
        null,
        (value) => value === null || isValidPosition(value),
    );

    const [automaticJumpRun, setAutomaticJumpRun] = useMapState(
        "map_run_automatic",
        true,
        (value) => typeof value === "boolean",
    );

    const disableAutomaticJumpRun = () => {
        if (QUERY_PARAMS.peek().map_run_automatic !== "false") {
            setAutomaticJumpRun(false);
        }
    };

    const [jumpers, setJumpers] = useMapState(
        "map_jumpers",
        [{ ...DEFAULT_JUMPER }],
        (value) => Array.isArray(value) && value.every(isValidJumper),
    );

    const [nextJumper, setNextJumper] = useMapState(
        "map_next_jumper",
        { ...DEFAULT_JUMPER },
        isValidJumper,
    );

    const defaultJumpRunDirection = parseDefaultDirection(
        QUERY_PARAMS.value.default_jump_run_direction,
    );

    const [jumpRunSettings, setJumpRunSettings] = useMapState(
        "map_run_settings",
        {
            direction: defaultJumpRunDirection,
            speedKmh: 157,
            separationSeconds: 5,
            exitHeight: 4000,
            wingsuitGlideRatio: DEFAULT_WINGSUIT_GLIDE_RATIO,
            wingsuitDescentRateMps: DEFAULT_WINGSUIT_DESCENT_RATE_MPS,
            canopyGlideRatio: DEFAULT_CANOPY_GLIDE_RATIO,
            canopyDescentRateMps: DEFAULT_CANOPY_DESCENT_RATE_MPS,
        },
        isValidJumpRunSettings,
    );

    const defaultJumperCount = parseDefaultJumperCount(
        QUERY_PARAMS.value.default_jump_group_count,
    );

    return {
        jumpRunStart,
        setJumpRunStart,
        automaticJumpRun,
        setAutomaticJumpRun,
        disableAutomaticJumpRun,
        jumpers,
        setJumpers,
        nextJumper,
        setNextJumper,
        jumpRunSettings,
        setJumpRunSettings,
        defaultJumpRunDirection,
        defaultJumperCount,
    };
}

function parseDefaultDirection(text: string | undefined) {
    const value = Number(text);
    const isBearing = Number.isFinite(value) && value >= 0 && value <= 360;

    return text?.trim() && isBearing ? value : 0;
}

function parseDefaultJumperCount(text: string | undefined) {
    const value = Number(text);
    const isGroupSize = Number.isInteger(value) && value >= 1 && value <= 100;

    return text?.trim() && isGroupSize ? value : 6;
}
