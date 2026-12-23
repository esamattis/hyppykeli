import { FieldHelp, FormField, NumberInput } from "#app/shared/FormFields.tsx";
import type { ComponentChildren, ComponentProps } from "preact";

interface SettingFieldProps {
    id: string;
    label: string;
    tooltip?: string;
    wideHelp?: boolean;
    help: ComponentChildren;
    class?: string;
    input: Omit<ComponentProps<typeof NumberInput>, "id">;
}

/** A number setting with a labelled help popup. */
export function SettingField({
    id,
    label,
    tooltip,
    wideHelp,
    help,
    class: className = "setting-with-help",
    input,
}: SettingFieldProps) {
    return (
        <FormField
            id={id}
            label={label}
            class={className}
            labelClassName="setting-label"
            help={
                <FieldHelp title={label} tooltip={tooltip} wide={wideHelp}>
                    {help}
                </FieldHelp>
            }
        >
            <NumberInput id={id} {...input} />
        </FormField>
    );
}
