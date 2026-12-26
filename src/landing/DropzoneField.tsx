import { ClearableInput, FormField } from "#app/shared/FormFields.tsx";
import type { ClipboardEventHandler, ComponentChildren } from "preact";
import type {
    DropzoneFieldName,
    DropzoneForm,
} from "#app/landing/useDropzoneFields.ts";

interface DropzoneFieldProps {
    form: DropzoneForm;
    name: DropzoneFieldName;
    label: string;
    /** Names the field in the accessible label of its clear button. */
    inputLabel: string;
    placeholder: string;
    required?: boolean;
    type?: "number";
    step?: string;
    min?: number;
    max?: number;
    onPaste?: ClipboardEventHandler<HTMLInputElement>;
    /** Shown between the input and the help text. */
    children?: ComponentChildren;
    help?: ComponentChildren;
}

/** A labelled, clearable input of the new dropzone form with its help text. */
export function DropzoneField({
    form,
    name,
    label,
    inputLabel,
    children,
    help,
    ...inputProps
}: DropzoneFieldProps) {
    return (
        <>
            <FormField
                id={name}
                label={label}
                layout="plain"
                class="field grid min-w-0 gap-2"
                labelClassName="font-semibold leading-[1.4]"
            >
                <ClearableInput
                    {...inputProps}
                    name={name}
                    value={form.fields[name]}
                    label={inputLabel}
                    onInput={form.updateField}
                    onClear={() => form.clearField(name)}
                />
            </FormField>
            {children}
            {help && (
                <div class="desc mt-1.5 text-xs leading-normal text-muted">
                    {help}
                </div>
            )}
        </>
    );
}
