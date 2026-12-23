import { cx } from "#app/shared/cx.ts";
import "./FormFields.css";
import { Button } from "#app/shared/Button.tsx";
import { Help } from "#app/shared/Help.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import { useRef } from "preact/hooks";
import type { ComponentChildren, JSX, Ref } from "preact";

interface FormFieldProps {
    id: string;
    label?: ComponentChildren;
    help?: ComponentChildren;
    layout?: "compact" | "stacked" | "plain";
    class?: string;
    labelClassName?: string;
    children?: ComponentChildren;
}

interface FieldHelpProps {
    title: string;
    tooltip?: string;
    wide?: boolean;
    children?: ComponentChildren;
}

type NumberInputProps = Omit<
    JSX.InputHTMLAttributes<HTMLInputElement>,
    "type" | "onInput" | "ref"
> & {
    inputRef?: Ref<HTMLInputElement>;
    onDraftChange?: (value: string) => void;
    onValueChange?: (value: number, input: HTMLInputElement) => void;
    onInput?: JSX.InputEventHandler<HTMLInputElement>;
};

type CheckboxFieldProps = Omit<
    JSX.InputHTMLAttributes<HTMLInputElement>,
    "type" | "class" | "className" | "children" | "onChange"
> & {
    label: ComponentChildren;
    class?: string;
    onCheckedChange?: (checked: boolean) => void;
};

interface ClearableInputProps {
    required?: boolean;
    name: string;
    id?: string;
    label: string;
    "aria-label"?: string;
    placeholder?: string;
    value: string;
    type?: "text" | "number";
    step?: string;
    min?: number;
    max?: number;
    onInput: JSX.InputEventHandler<HTMLInputElement>;
    onClear: () => void;
    onPaste?: JSX.ClipboardEventHandler<HTMLInputElement>;
}

/** A label, optional help, and control. Parents own page layouts and drafts. */
export function FormField({
    id,
    label,
    help,
    layout = "compact",
    class: className = "",
    labelClassName = "",
    children,
}: FormFieldProps) {
    const fieldLabel =
        label == null ? null : (
            <label class={layout === "plain" ? labelClassName : ""} for={id}>
                {label}
            </label>
        );

    // Compact fields and fields with help put the label on a row of its own.
    function labelRow() {
        if (layout !== "compact" && !help) {
            return fieldLabel;
        }

        if (label == null) {
            return null;
        }

        return (
            <div class={`form-field-label ${labelClassName}`}>
                {fieldLabel}
                {help && <span class="FormField-end">{help}</span>}
            </div>
        );
    }

    return (
        <div
            class={`FormField form-field ${layout}-field ${layout === "compact" ? "text-rem-0-7" : ""} ${className}`}
        >
            {labelRow()}
            {children}
        </div>
    );
}

/**
 * Keep drafts editable and notify value consumers only after native validation.
 * Raw onInput remains available for editors that store incomplete values.
 */
export function NumberInput({
    inputRef,
    onDraftChange,
    onValueChange,
    onInput,
    ...props
}: NumberInputProps) {
    return (
        <input
            {...props}
            ref={inputRef}
            type="number"
            onInput={(event) => {
                const input = event.currentTarget;
                onDraftChange?.(input.value);
                if (onValueChange && input.checkValidity()) {
                    onValueChange(Number(input.value), input);
                }

                onInput?.(event);
            }}
        />
    );
}

export function ClearableInput({
    name,
    id,
    label,
    "aria-label": ariaLabel,
    placeholder,
    value,
    type = "text",
    step,
    min,
    max,
    onInput,
    onClear,
    onPaste,
    required,
}: ClearableInputProps) {
    const inputRef = useRef<HTMLInputElement>(null);

    function clear() {
        if (inputRef.current) {
            inputRef.current.value = "";
        }

        onClear();
        inputRef.current?.focus();
    }

    return (
        <div class="ClearableInput">
            <input
                ref={inputRef}
                id={id ?? name}
                type={type}
                name={name}
                aria-label={ariaLabel}
                placeholder={placeholder}
                step={step}
                min={min}
                max={max}
                value={value}
                required={required}
                onInput={onInput}
                onPaste={onPaste}
            />
            {value ? (
                <Button
                    class="clear-input p-0"
                    type="button"
                    aria-label={t("landing.clear", label)}
                    data-tooltip={t("landing.clear", label)}
                    onClick={clear}
                >
                    <Icon name="close" size={18} />
                </Button>
            ) : null}
        </div>
    );
}

export function CheckboxField({
    label,
    class: className = "text-rem-0-8",
    onCheckedChange,
    ...inputProps
}: CheckboxFieldProps) {
    return (
        <label class={cx("CheckboxField", className)}>
            <input
                {...inputProps}
                type="checkbox"
                onChange={(event) =>
                    onCheckedChange?.(event.currentTarget.checked)
                }
            />
            {label}
        </label>
    );
}

export function FieldHelp({ title, tooltip, wide, children }: FieldHelpProps) {
    return (
        <Help
            label={`${title}: ${t("common.help")}`}
            tooltip={tooltip}
            wide={wide}
        >
            <h3>{title}</h3>
            {children}
        </Help>
    );
}
