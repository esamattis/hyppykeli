import { getWindAtHeight } from "#app/map/freefall.ts";
import { t } from "#app/i18n/index.ts";
import type {
    JumpRunCalculation,
    JumpRunPlacement,
    JumpRunSettings,
    WindAtHeight,
} from "#app/map/types.ts";

/** Explain why the run that failed with these inputs cannot be calculated. */
export function getJumpRunError(
    freefallWinds: WindAtHeight[],
    settings: JumpRunSettings,
    calculation: JumpRunCalculation,
    placement: JumpRunPlacement | null,
) {
    if (!getWindAtHeight(freefallWinds, settings.exitHeight)) {
        return t("map.jumpRunWindMissing");
    }

    if (!calculation.velocity) {
        return t("map.jumpRunTrackInfeasible");
    }

    if (placement === "landing") {
        return t("map.automaticRunUnavailable");
    }

    return t("map.jumpRunUnavailable");
}
