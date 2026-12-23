import { openingTargetForRun } from "#app/map/jumpRun.ts";
import { writeMapQuery } from "#app/map/mapQuery.ts";
import { navigateQs } from "#app/state/query.ts";
import { useRef, useState } from "preact/hooks";
import type {
    JumpRunCalculation,
    JumpRunJumper,
    JumpRunPlacement,
    JumpRunSettings,
    WindAtHeight,
} from "#app/map/types.ts";
import type { JumpRunState } from "#app/map/useJumpRunState.ts";
import type { LatLngLiteral } from "leaflet";

export type OpeningTarget = ReturnType<typeof useOpeningTarget>;

/**
 * Where the middle of the group should open, remembered for the run it belongs
 * to, and saving of runs positioned around it.
 */
export function useOpeningTarget(
    { jumpRunStart, jumpRunSettings, jumpers }: JumpRunState,
    calculation: JumpRunCalculation,
    freefallWinds: WindAtHeight[],
) {
    const openingTargetRef = useRef<LatLngLiteral>(null);
    const openingTargetKeyRef = useRef("");

    const [placementUnavailable, setPlacementUnavailable] =
        useState<JumpRunPlacement | null>(null);

    /** Identifies a run and the winds it was calculated with. */
    const openingKey = (
        start: LatLngLiteral | null,
        settings: JumpRunSettings,
        group: JumpRunJumper[],
    ) => JSON.stringify([start, settings, group, freefallWinds]);

    const currentOpeningTarget = () => {
        // Preserve the target across rotations, but derive it again after
        // other edits or restored URL state.
        const key = openingKey(jumpRunStart, jumpRunSettings, jumpers);
        if (key !== openingTargetKeyRef.current) {
            openingTargetRef.current = jumpRunStart
                ? openingTargetForRun(
                      jumpRunStart,
                      jumpRunSettings,
                      jumpers,
                      calculation,
                  )
                : null;

            openingTargetKeyRef.current = key;
        }

        return openingTargetRef.current;
    };

    /** Keep the last target for an edited run that has no new one. */
    const retainOpeningTarget = (
        start: LatLngLiteral | null,
        settings: JumpRunSettings,
        group: JumpRunJumper[],
    ) => {
        openingTargetKeyRef.current = openingKey(start, settings, group);
    };

    const forgetOpeningTarget = () => {
        openingTargetRef.current = null;
    };

    const savePositionedRun = (
        target: LatLngLiteral,
        start: LatLngLiteral,
        settings: JumpRunSettings,
        group: JumpRunJumper[],
    ) => {
        setPlacementUnavailable(null);
        openingTargetRef.current = { lat: target.lat, lng: target.lng };
        openingTargetKeyRef.current = openingKey(start, settings, group);

        navigateQs(
            {
                ...writeMapQuery("map_run_start", start),
                ...writeMapQuery("map_run_settings", settings),
                ...writeMapQuery("map_jumpers", group),
            },
            { replace: true },
        );
    };

    return {
        placementUnavailable,
        setPlacementUnavailable,
        openingKey,
        currentOpeningTarget,
        retainOpeningTarget,
        forgetOpeningTarget,
        savePositionedRun,
    };
}
