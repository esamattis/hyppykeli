import { FormField, NumberInput } from "#app/shared/FormFields.tsx";
import { t } from "#app/i18n/index.ts";
import { FreefallHelp } from "#app/map/FreefallHelp.tsx";
import { useId } from "preact/hooks";
import type { ComponentChildren, ComponentProps, RefObject } from "preact";
import type { JumpRunJumper } from "#app/map/types.ts";
import { CELL } from "#app/shared/tableStyles.ts";

interface FreefallFieldsProps {
    children?: ComponentChildren;
    exitHeight: number;
    openingDraft: string;
    speedDraft: string;
    openingRef?: RefObject<HTMLInputElement | null>;
    tableCells?: boolean;
    onDraftChange: (field: keyof JumpRunJumper, value: string) => void;
    onChange: (field: keyof JumpRunJumper, value: number) => void;
}

interface FreefallInputProps {
    id: string;
    field: "openingHeight" | "freefallSpeed";
    tableCells: boolean;
    input: Omit<ComponentProps<typeof NumberInput>, "id" | "aria-label">;
}

/** In table cells the column header labels the input and offers the help. */
function FreefallInput({ id, field, tableCells, input }: FreefallInputProps) {
    const name = t(`settings.${field}`);
    const label = tableCells ? undefined : name;
    const help = tableCells ? undefined : <FreefallHelp field={field} />;
    const ariaLabel = tableCells ? name : undefined;

    return (
        <FormField
            id={id}
            label={label}
            help={help}
            class="freefall-field"
            labelClassName="field-label"
        >
            <NumberInput id={id} aria-label={ariaLabel} {...input} />
        </FormField>
    );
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
        <FreefallInput
            id={`${id}-opening`}
            field="openingHeight"
            tableCells={tableCells}
            input={{
                required: true,
                min: 800,
                max: exitHeight - 1,
                step: 100,
                inputRef: openingRef,
                value: openingDraft,
                onDraftChange: (value) => onDraftChange("openingHeight", value),
                onValueChange: (value) => onChange("openingHeight", value),
            }}
        />
    );

    const speed = (
        <FreefallInput
            id={`${id}-speed`}
            field="freefallSpeed"
            tableCells={tableCells}
            input={{
                required: true,
                min: 20,
                step: 20,
                value: speedDraft,
                onDraftChange: (value) => onDraftChange("speedKmh", value),
                onValueChange: (value) => onChange("speedKmh", value),
            }}
        />
    );

    if (tableCells) {
        return (
            <>
                <td class={CELL}>{speed}</td>
                <td class={CELL}>{opening}</td>
            </>
        );
    }

    return (
        <>
            {opening}
            {children}
            {speed}
        </>
    );
}
