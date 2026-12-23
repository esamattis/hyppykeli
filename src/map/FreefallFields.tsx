import { FormField, NumberInput } from "#app/shared/FormFields.tsx";
import { t } from "#app/i18n/index.ts";
import { FreefallHelp } from "#app/map/FreefallHelp.tsx";
import { useId } from "preact/hooks";
import type { ComponentChildren, RefObject } from "preact";
import type { JumpRunJumper } from "#app/map/types.ts";

interface FreefallFieldsProps {
    children?: ComponentChildren;
    exitHeight: number;
    openingDraft: string;
    speedDraft: string;
    openingRef?: RefObject<HTMLInputElement>;
    tableCells?: boolean;
    onDraftChange: (field: keyof JumpRunJumper, value: string) => void;
    onChange: (field: keyof JumpRunJumper, value: number) => void;
}

/** Shared opening-height and freefall-speed inputs; parents own their drafts. */
export function FreefallFields({
    exitHeight,
    openingDraft,
    speedDraft,
    openingRef,
    tableCells = false,
    onDraftChange,
    onChange,
    children,
}: FreefallFieldsProps) {
    const id = useId();
    const opening = (
        <FormField
            id={`${id}-opening`}
            label={tableCells ? undefined : t("settings.openingHeight")}
            help={
                tableCells ? undefined : <FreefallHelp field="openingHeight" />
            }
            class="freefall-field"
            labelClassName="field-label"
        >
            <NumberInput
                id={`${id}-opening`}
                aria-label={
                    tableCells ? t("settings.openingHeight") : undefined
                }
                required={true}
                min={800}
                max={exitHeight - 1}
                step={100}
                inputRef={openingRef}
                value={openingDraft}
                onDraftChange={(value) => onDraftChange("openingHeight", value)}
                onValueChange={(value) => onChange("openingHeight", value)}
            />
        </FormField>
    );
    const speed = (
        <FormField
            id={`${id}-speed`}
            label={tableCells ? undefined : t("settings.freefallSpeed")}
            help={
                tableCells ? undefined : <FreefallHelp field="freefallSpeed" />
            }
            class="freefall-field"
            labelClassName="field-label"
        >
            <NumberInput
                id={`${id}-speed`}
                aria-label={
                    tableCells ? t("settings.freefallSpeed") : undefined
                }
                required={true}
                min={20}
                step={20}
                value={speedDraft}
                onDraftChange={(value) => onDraftChange("speedKmh", value)}
                onValueChange={(value) => onChange("speedKmh", value)}
            />
        </FormField>
    );
    if (tableCells)
        return (
            <>
                <td>{speed}</td>
                <td>{opening}</td>
            </>
        );
    return (
        <>
            {opening}
            {children}
            {speed}
        </>
    );
}
