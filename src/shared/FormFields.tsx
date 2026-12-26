import { cn } from "#app/shared/cn.ts";
import { Button } from "#app/shared/Button.tsx";
import { Help } from "#app/shared/Help.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import { useRef } from "preact/hooks";
import type {
    ClipboardEventHandler,
    ComponentChildren,
    InputEventHandler,
    LooseInputHTMLAttributes,
    Ref,
} from "preact";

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
    LooseInputHTMLAttributes<HTMLInputElement>,
    "type" | "role" | "onInput" | "ref"
> & {
    inputRef?: Ref<HTMLInputElement>;
    onDraftChange?: (value: string) => void;
    onValueChange?: (value: number, input: HTMLInputElement) => void;
    onInput?: InputEventHandler<HTMLInputElement>;
};

type CheckboxFieldProps = Omit<
    LooseInputHTMLAttributes<HTMLInputElement>,
    "type" | "role" | "class" | "className" | "children" | "onChange"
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
    /** Small enough for a table cell. */
    compact?: boolean;
    inputClass?: string;
    type?: "text" | "number";
    step?: string;
    min?: number;
    max?: number;
    onInput: InputEventHandler<HTMLInputElement>;
    onClear: () => void;
    onPaste?: ClipboardEventHandler<HTMLInputElement>;
}

const FIELD_LAYOUTS = {
    compact: "compact-field grid min-w-0 gap-1 self-end text-xs",
    stacked: "stacked-field grid gap-1.5",
    plain: "plain-field",
};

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
    // Compact fields and fields with help put the label on a row of its own.
    const ownRow = layout === "compact" || Boolean(help);

    const fieldLabel =
        label == null ? null : (
            <label
                class={cn(
                    layout === "compact" && "m-0 block wrap-anywhere",
                    !ownRow && labelClassName,
                )}
                for={id}
            >
                {label}
            </label>
        );

    function labelRow() {
        if (!ownRow) {
            return fieldLabel;
        }

        if (label == null) {
            return null;
        }

        return (
            <div
                class={cn(
                    "form-field-label",
                    layout === "compact" && "flex items-center justify-between",
                    labelClassName,
                )}
            >
                {fieldLabel}
                {help && <span class="-mx-1 shrink-0">{help}</span>}
            </div>
        );
    }

    return (
        <div
            class={cn("FormField form-field", FIELD_LAYOUTS[layout], className)}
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
            class="min-h-9 w-full min-w-0 px-2 py-1.5"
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
    compact = false,
    inputClass,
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

    const sharedInputProps = {
        ref: inputRef,
        class: cn(
            "w-full",
            compact ? "min-h-9 min-w-0 p-1.5" : "py-2 pr-9.5 pl-2.5",
            compact && value && "pr-5.5",
            inputClass,
        ),
        id: id ?? name,
        name,
        "aria-label": ariaLabel,
        placeholder,
        step,
        min,
        max,
        value,
        required,
        onInput,
        onPaste,
    };

    return (
        <div
            class={cn(
                "ClearableInput relative inline-flex max-w-full",
                !compact && "w-full",
            )}
        >
            {type === "number" ? (
                <input {...sharedInputProps} type="number" />
            ) : (
                <input {...sharedInputProps} type="text" />
            )}
            {value ? (
                <Button
                    class={cn(
                        "clear-input absolute top-1/2 right-1 grid size-7.5 -translate-y-1/2 place-items-center border-0 bg-transparent p-0",
                        compact && "right-0.5 w-5",
                    )}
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
    class: className = "text-xs",
    onCheckedChange,
    ...inputProps
}: CheckboxFieldProps) {
    return (
        <label
            class={cn(
                "CheckboxField inline-flex cursor-pointer items-center gap-1.5",
                className,
            )}
        >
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
