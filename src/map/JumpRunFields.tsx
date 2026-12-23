import { SettingField } from "#app/map/SettingField.tsx";
import { navigateQs } from "#app/state/query.ts";
import { t } from "#app/i18n/index.ts";
import type { SettingsDraft } from "#app/map/useJumpRunDrafts.ts";
import type { JumpRunSettings, JumpRunJumper } from "#app/map/types.ts";

interface JumpRunFieldsProps {
    idPrefix: string;
    draft: SettingsDraft;
    onDraftChange: (field: keyof SettingsDraft, value: string) => void;
    onChange: (changes: Partial<JumpRunSettings>) => void;
    jumpers: JumpRunJumper[];
    nextJumper: JumpRunJumper;
    defaultJumperCount: number;
    onDefaultJumperCountChange: (count: number) => void;
}

/** Settings of the aircraft run itself: heights, speed and exits. */
export function JumpRunFields({
    idPrefix,
    draft,
    onDraftChange,
    onChange,
    jumpers,
    nextJumper,
    defaultJumperCount,
    onDefaultJumperCountChange,
}: JumpRunFieldsProps) {
    const highestOpening = Math.max(
        800,
        nextJumper.openingHeight,
        ...jumpers.map((jumper) => jumper.openingHeight),
    );

    return (
        <>
            <SettingField
                id={`${idPrefix}-elevation`}
                label={t("settings.elevation")}
                tooltip={t("settings.elevationTooltip")}
                help={<p>{t("settings.elevationHelp")}</p>}
                input={{
                    min: 0,
                    max: 4200,
                    step: "any",
                    value: draft.elevation,
                    onDraftChange: (value) => onDraftChange("elevation", value),
                    onValueChange: (_value, input) =>
                        navigateQs(
                            { elevation: input.value || undefined },
                            { replace: true },
                        ),
                }}
            />
            <SettingField
                id={`${idPrefix}-exit`}
                label={t("settings.exitHeight")}
                tooltip={t("settings.exitHeightTooltip")}
                help={
                    <>
                        <p>{t("settings.exitExplanation")}</p>
                        <p>{t("settings.profileRange")}</p>
                        <p>{t("settings.altitudeReferenceHelp")}</p>
                    </>
                }
                input={{
                    required: true,
                    min: highestOpening + 1,
                    step: 1,
                    value: draft.exitHeight,
                    onDraftChange: (value) =>
                        onDraftChange("exitHeight", value),
                    onValueChange: (value) => onChange({ exitHeight: value }),
                }}
            />
            <SettingField
                id={`${idPrefix}-speed`}
                label={t("settings.jumpRunSpeed")}
                tooltip={t("settings.jumpRunSpeedTooltip")}
                wideHelp={true}
                help={<p>{t("settings.speedExplanation")}</p>}
                input={{
                    required: true,
                    min: 1,
                    max: 1000,
                    step: 1,
                    value: draft.speedKmh,
                    onDraftChange: (value) => onDraftChange("speedKmh", value),
                    onValueChange: (value) => onChange({ speedKmh: value }),
                }}
            />
            <SettingField
                id={`${idPrefix}-interval`}
                label={t("settings.jumperInterval")}
                tooltip={t("settings.jumperIntervalTooltip")}
                help={<p>{t("settings.jumperIntervalHelp")}</p>}
                input={{
                    required: true,
                    min: 1,
                    max: 120,
                    step: 1,
                    value: draft.separationSeconds,
                    onDraftChange: (value) =>
                        onDraftChange("separationSeconds", value),
                    onValueChange: (value) =>
                        onChange({ separationSeconds: value }),
                }}
            />
            <SettingField
                id={`${idPrefix}-count`}
                label={t("settings.defaultJumperCount")}
                tooltip={t("settings.defaultJumperCountTooltip")}
                help={<p>{t("settings.defaultJumperCountHelp")}</p>}
                input={{
                    min: 1,
                    max: 100,
                    step: 1,
                    value: defaultJumperCount,
                    onValueChange: onDefaultJumperCountChange,
                }}
            />
        </>
    );
}
