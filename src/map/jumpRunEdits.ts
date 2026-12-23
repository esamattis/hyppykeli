import { jumpRunCoordinates } from "#app/map/freefall.ts";
import { writeMapQuery } from "#app/map/mapQuery.ts";
import { DEFAULT_JUMPER } from "#app/map/useJumpRunState.ts";
import { navigateQs } from "#app/state/query.ts";
import type { JumpRunJumper, JumpRunVelocity } from "#app/map/types.ts";
import type { JumpRunState } from "#app/map/useJumpRunState.ts";
import type { OpeningTarget } from "#app/map/useOpeningTarget.ts";

interface JumpRunEditOptions {
    state: JumpRunState;
    jumpRunVelocity: JumpRunVelocity | null;
    openingTarget: OpeningTarget;
    leaveDirectionMode: () => void;
}

/** Changing the jumpers of the run, and removing the run. */
export function createJumpRunEdits({
    state,
    jumpRunVelocity,
    openingTarget,
    leaveDirectionMode,
}: JumpRunEditOptions) {
    const {
        jumpRunStart,
        setJumpRunStart,
        jumpRunSettings,
        setJumpRunSettings,
        jumpers,
        setJumpers,
        defaultJumpRunDirection,
        disableAutomaticJumpRun,
    } = state;

    const applyJumpers = (group: JumpRunJumper[]) => {
        disableAutomaticJumpRun();
        if (
            !jumpRunStart ||
            !jumpRunVelocity ||
            !group.length ||
            group.length === jumpers.length
        ) {
            setJumpers(group);
            return;
        }

        // Keep the exit-sequence center fixed as its length changes.
        const [lat, lng] = jumpRunCoordinates(
            jumpRunStart,
            jumpRunSettings,
            (jumpers.length - group.length) / 2,
            jumpRunVelocity.ground,
        );

        navigateQs(
            {
                ...writeMapQuery("map_run_start", { lat, lng }),
                ...writeMapQuery("map_jumpers", group),
            },
            { replace: true },
        );
    };

    const clearRun = () => {
        openingTarget.forgetOpeningTarget();

        setJumpRunSettings({
            ...jumpRunSettings,
            direction: defaultJumpRunDirection,
        });

        setJumpRunStart(null);
        leaveDirectionMode();
    };

    const clear = () => {
        disableAutomaticJumpRun();
        openingTarget.setPlacementUnavailable(null);
        clearRun();
        setJumpers([{ ...DEFAULT_JUMPER }]);
    };

    const undo = () => {
        disableAutomaticJumpRun();
        openingTarget.setPlacementUnavailable(null);
        if (jumpers.length > 1) {
            applyJumpers(jumpers.slice(0, -1));
        } else {
            clearRun();
        }
    };

    return { applyJumpers, clear, undo };
}
