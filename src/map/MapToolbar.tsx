import {
    getCanopyDistances,
    getFreefallDistances,
    getJumpRunLength,
} from "#app/map/jumpRunDistances.ts";
import { FreefallToolbar } from "#app/map/FreefallToolbar.tsx";
import { ReachAreas } from "#app/map/ReachAreas.tsx";
import { navigateQs } from "#app/state/query.ts";
import type { JumpRun } from "#app/map/useJumpRun.ts";
import type { useDirectionMode } from "#app/map/useDirectionMode.ts";
import type { Map as LeafletMap } from "leaflet";
import type { ComponentProps } from "preact";

type ToolbarProps = ComponentProps<typeof FreefallToolbar>;

/** Connect the toolbar to the jump run, direction mode and reach areas. */
export function MapToolbar({
    jumpRun,
    directionMode,
    leafletInstance,
    satellite,
    fullWindow,
    mobile,
    expanded,
    errors,
    windLevels,
    selectedWindDirection,
    onShare,
    onToggleExpanded,
}: {
    jumpRun: JumpRun;
    directionMode: ReturnType<typeof useDirectionMode>;
    leafletInstance: LeafletMap | null;
    satellite: boolean;
    fullWindow: boolean;
    mobile: boolean;
    expanded: boolean;
    errors: string[];
    windLevels: ToolbarProps["windLevels"];
    selectedWindDirection: ToolbarProps["jumpRun"]["selectedWindDirection"];
    onShare: ToolbarProps["onShare"];
    onToggleExpanded: ToolbarProps["onToggleExpanded"];
}) {
    const {
        jumpRunStart,
        jumpRunSettings,
        jumpers,
        nextJumper,
        jumperCount,
        automaticJumpRun,
    } = jumpRun;

    const reach = {
        map: leafletInstance,
        target: jumpRun.runLandingTarget,
        winds: jumpRun.canopyWinds,
        openingHeights: (jumpers.length ? jumpers : [nextJumper]).map(
            (jumper) => jumper.openingHeight,
        ),
        settings: jumpRunSettings,
        satellite,
    };

    const resetDirection = () => {
        directionMode.leaveDirectionMode();

        jumpRun.applyJumpRunSettings({
            ...jumpRunSettings,
            direction: jumpRun.intoWindDirection,
        });
    };

    return (
        <FreefallToolbar
            wingsuitReach={<ReachAreas kind="wingsuit" {...reach} />}
            canopyReach={<ReachAreas {...reach} />}
            fullWindow={fullWindow}
            mobile={mobile}
            expanded={expanded}
            errors={errors}
            automaticJumpRun={automaticJumpRun}
            onAutomaticJumpRunChange={jumpRun.changeAutomaticJumpRun}
            canPosition={jumpRun.canPositionAutomatic}
            onPosition={() => jumpRun.positionAutomaticJumpRun(true)}
            onShare={onShare}
            onToggleExpanded={onToggleExpanded}
            openingDistances={jumpRun.openingDistances}
            freefallDistances={getFreefallDistances(jumpRun)}
            canopyDistances={getCanopyDistances(jumpRun)}
            jumpRunLengthMeters={getJumpRunLength(jumpRun)}
            jumpRun={{
                settings: jumpRunSettings,
                defaultJumperCount: jumpRun.defaultJumperCount,
                jumpers,
                nextJumper,
                onNextJumperChange: jumpRun.setNextJumper,
                onJumpersChange: jumpRun.applyJumpers,
                onChange: jumpRun.applyJumpRunSettings,
                onDefaultJumperCountChange: (count) =>
                    navigateQs(
                        { default_jump_group_count: String(count) },
                        { replace: true },
                    ),
                directionActive: directionMode.placingDirection,
                canAim: !!jumpRunStart,
                selectedWindDirection,
                onResetDirection: resetDirection,
                onToggleDirection: directionMode.toggleDirectionMode,
                onAdd: () =>
                    jumpRun.applyJumpers([...jumpers, { ...nextJumper }]),
            }}
            windLevels={windLevels}
            arrowCount={jumpRunStart ? Math.max(1, jumperCount) : 0}
            onClear={jumpRun.clear}
            onUndo={jumpRun.undo}
        />
    );
}
