import { Button } from "#app/shared/Button.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import { FreefallFields } from "#app/map/FreefallFields.tsx";
import { SpeedPresets } from "#app/map/SpeedPresets.tsx";
import type { JumperDraft } from "#app/map/useJumpRunDrafts.ts";
import type { JumpRunJumper } from "#app/map/types.ts";

interface NextJumperFieldsProps {
    exitHeight: number;
    draft: JumperDraft;
    onDraftChange: (field: keyof JumpRunJumper, value: string) => void;
    onChange: (field: keyof JumpRunJumper, value: number) => void;
    onAdd: () => void;
}

export function NextJumperFields({
    exitHeight,
    draft,
    onDraftChange,
    onChange,
    onAdd,
}: NextJumperFieldsProps) {
    const selectPreset = (speedKmh: number) => {
        onDraftChange("speedKmh", String(speedKmh));
        onChange("speedKmh", speedKmh);
    };

    return (
        <fieldset class="next-jumper px-2.5 pt-2 pb-2.5">
            <legend class="text-rem-0-8">{t("settings.nextJumper")}</legend>
            <p class="next-jumper-help text-rem-0-7 m-0 mb-1">
                {t("settings.nextJumperHelp")}
            </p>
            <FreefallFields
                exitHeight={exitHeight}
                openingDraft={draft.openingHeight}
                speedDraft={draft.speedKmh}
                onDraftChange={onDraftChange}
                onChange={onChange}
            />
            <SpeedPresets onSelect={selectPreset} />
            <Button
                type="button"
                class="add-jumper text-rem-0-8 py-1.5 px-2"
                onClick={onAdd}
            >
                <Icon name="plus" size={16} />
                {t("settings.addJumper")}
            </Button>
        </fieldset>
    );
}
