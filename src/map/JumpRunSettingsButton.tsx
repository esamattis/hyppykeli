import { Dialog } from "#app/shared/Dialog.tsx";
import { ManualWindTable } from "#app/manual/ManualWindTable.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { t } from "#app/i18n/index.ts";
import { DirectionField } from "#app/map/DirectionField.tsx";
import { JumpRunFields } from "#app/map/JumpRunFields.tsx";
import {
    CanopyFields,
    WingsuitFields,
} from "#app/map/FlightPerformanceFields.tsx";
import { NextJumperFields } from "#app/map/NextJumperFields.tsx";
import { JumperTable } from "#app/map/JumperTable.tsx";
import {
    useJumperDrafts,
    useSettingsDraft,
} from "#app/map/useJumpRunDrafts.ts";
import { useId, useRef, useState } from "preact/hooks";
import type { JumpRunSettings, JumpRunJumper } from "#app/map/types.ts";

export interface JumpRunControlsProps {
    settings: JumpRunSettings;
    defaultJumperCount: number;
    jumpers: JumpRunJumper[];
    nextJumper: JumpRunJumper;
    onNextJumperChange: (
        jumper: JumpRunJumper | ((current: JumpRunJumper) => JumpRunJumper),
    ) => void;
    onJumpersChange: (jumpers: JumpRunJumper[]) => void;
    onChange: (settings: JumpRunSettings) => void;
    onDefaultJumperCountChange: (count: number) => void;
    directionActive: boolean;
    canAim: boolean;
    selectedWindDirection: number | null;
    onToggleDirection: () => void;
    onResetDirection: () => void;
    onAdd: () => void;
}

export function JumpRunSettingsButton({
    settings,
    defaultJumperCount,
    jumpers,
    nextJumper,
    onNextJumperChange,
    onChange,
    onDefaultJumperCountChange,
    onJumpersChange,
    onAdd,
}: JumpRunControlsProps) {
    const titleId = useId();
    const [windSession, setWindSession] = useState(0);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const settingsDraft = useSettingsDraft(settings);
    const jumperDrafts = useJumperDrafts(jumpers, nextJumper);

    const changeSettings = (changes: Partial<JumpRunSettings>) => {
        onChange({ ...settings, ...changes });
    };

    const changeNextJumper = (field: keyof JumpRunJumper, value: number) => {
        onNextJumperChange((current) => ({ ...current, [field]: value }));
    };

    const updateJumper = (
        index: number,
        field: keyof JumpRunJumper,
        value: number,
    ) => {
        onJumpersChange(
            jumpers.map((jumper, i) =>
                i === index ? { ...jumper, [field]: value } : jumper,
            ),
        );
    };

    const removeJumper = (index: number) => {
        jumperDrafts.remove(index);
        onJumpersChange(jumpers.filter((_, i) => i !== index));
    };

    const addJumper = () => {
        jumperDrafts.add();
        onAdd();
    };

    const open = () => {
        setWindSession((session) => session + 1);
        settingsDraft.reset();
        jumperDrafts.reset();
        dialogRef.current?.showModal();
    };

    const fieldProps = {
        idPrefix: titleId,
        draft: settingsDraft.draft,
        onDraftChange: settingsDraft.setField,
        onChange: changeSettings,
    };

    return (
        <>
            <ToolbarButton
                label={t("settings.jumpRun")}
                icon="settings"
                class="shrink-0"
                hasPopup="dialog"
                onClick={open}
            />
            <Dialog
                class="JumpRunSettingsButton w-[min(640px,calc(100vw-32px))]"
                dialogRef={dialogRef}
                labelledBy={titleId}
            >
                <h2 class="mx-0 mt-0 mb-3.5 text-lg" id={titleId}>
                    {t("settings.jumpRun")}
                </h2>
                <form
                    class="grid grid-cols-2 gap-x-2 gap-y-1.5"
                    onSubmit={(event: SubmitEvent) => event.preventDefault()}
                >
                    <DirectionField
                        id={`${titleId}-direction`}
                        direction={settings.direction}
                        onChange={(direction) => changeSettings({ direction })}
                    />
                    <JumpRunFields
                        {...fieldProps}
                        jumpers={jumpers}
                        nextJumper={nextJumper}
                        defaultJumperCount={defaultJumperCount}
                        onDefaultJumperCountChange={onDefaultJumperCountChange}
                    />
                    <WingsuitFields {...fieldProps} />
                    <CanopyFields {...fieldProps} />
                    <NextJumperFields
                        exitHeight={settings.exitHeight}
                        draft={jumperDrafts.nextDraft}
                        onDraftChange={jumperDrafts.setNextField}
                        onChange={changeNextJumper}
                        onAdd={addJumper}
                    />
                    {jumperDrafts.drafts.length > 0 && (
                        <JumperTable
                            exitHeight={settings.exitHeight}
                            drafts={jumperDrafts.drafts}
                            onDraftChange={jumperDrafts.setField}
                            onChange={updateJumper}
                            onRemove={removeJumper}
                        />
                    )}
                </form>
                <ManualWindTable
                    refreshKey={windSession}
                    idPrefix={titleId}
                    tableClassName="jump-run-wind-table"
                    explainDrift={true}
                />
            </Dialog>
        </>
    );
}
