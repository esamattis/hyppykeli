import { SettingField } from "#app/map/SettingField.tsx";
import { t } from "#app/i18n/index.ts";
import type { SettingsDraft } from "#app/map/useJumpRunDrafts.ts";
import type { JumpRunSettings } from "#app/map/types.ts";

interface FlightPerformanceFieldsProps {
    idPrefix: string;
    draft: SettingsDraft;
    onDraftChange: (field: keyof SettingsDraft, value: string) => void;
    onChange: (changes: Partial<JumpRunSettings>) => void;
}

export function WingsuitFields({
    idPrefix,
    draft,
    onDraftChange,
    onChange,
}: FlightPerformanceFieldsProps) {
    return (
        <>
            <SettingField
                id={`${idPrefix}-wingsuit-glide`}
                label={t("settings.wingsuitGlideRatio")}
                class="setting-with-help wingsuit-glide-field col-start-1"
                tooltip={t("settings.wingsuitGlideRatioTooltip")}
                wideHelp={true}
                help={<p>{t("settings.wingsuitGlideRatioHelp")}</p>}
                input={{
                    required: true,
                    min: 0.1,
                    step: "any",
                    value: draft.wingsuitGlideRatio,
                    onDraftChange: (value) =>
                        onDraftChange("wingsuitGlideRatio", value),
                    onValueChange: (value) =>
                        onChange({ wingsuitGlideRatio: value }),
                }}
            />
            <SettingField
                id={`${idPrefix}-wingsuit-descent`}
                label={t("settings.wingsuitDescentRate")}
                tooltip={t("settings.wingsuitDescentRateTooltip")}
                wideHelp={true}
                help={<p>{t("settings.wingsuitDescentRateHelp")}</p>}
                input={{
                    required: true,
                    min: 0.1,
                    step: "any",
                    value: draft.wingsuitDescentRateKmh,
                    onDraftChange: (value) =>
                        onDraftChange("wingsuitDescentRateKmh", value),
                    onValueChange: (value) =>
                        onChange({ wingsuitDescentRateMps: value / 3.6 }),
                }}
            />
        </>
    );
}

export function CanopyFields({
    idPrefix,
    draft,
    onDraftChange,
    onChange,
}: FlightPerformanceFieldsProps) {
    return (
        <>
            <SettingField
                id={`${idPrefix}-canopy-glide`}
                label={t("settings.canopyGlideRatio")}
                class="setting-with-help canopy-glide-field col-start-1"
                tooltip={t("settings.canopyGlideRatioTooltip")}
                wideHelp={true}
                help={<p>{t("settings.canopyGlideRatioHelp")}</p>}
                input={{
                    required: true,
                    min: 0.1,
                    step: "any",
                    value: draft.canopyGlideRatio,
                    onDraftChange: (value) =>
                        onDraftChange("canopyGlideRatio", value),
                    onValueChange: (value) =>
                        onChange({ canopyGlideRatio: value }),
                }}
            />
            <SettingField
                id={`${idPrefix}-canopy-descent`}
                label={t("settings.canopyDescentRate")}
                tooltip={t("settings.canopyDescentRateTooltip")}
                wideHelp={true}
                help={<p>{t("settings.canopyDescentRateHelp")}</p>}
                input={{
                    required: true,
                    min: 0.1,
                    step: "any",
                    value: draft.canopyDescentRateMps,
                    onDraftChange: (value) =>
                        onDraftChange("canopyDescentRateMps", value),
                    onValueChange: (value) =>
                        onChange({ canopyDescentRateMps: value }),
                }}
            />
        </>
    );
}
