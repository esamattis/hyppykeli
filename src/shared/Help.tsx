import { cn } from "#app/shared/cn.ts";
import { Button } from "#app/shared/Button.tsx";
import { t } from "#app/i18n/index.ts";
import { Dialog } from "#app/shared/Dialog.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { useRef } from "preact/hooks";
import type { ComponentChildren } from "preact";

export function Help(props: {
    children?: ComponentChildren;
    label?: string;
    tooltip?: string;
    id?: string;
    wide?: boolean;
    /** Classes of the help button. */
    class?: string;
    dialogClass?: string;
}) {
    const ref = useRef<HTMLDialogElement>(null);

    const open = () => {
        ref.current?.showModal();
    };

    return (
        <>
            <Button
                class={cn(
                    "Help help mx-1 my-0 inline-flex size-7 shrink-0 items-center justify-center rounded-full border-0 bg-transparent p-1 align-middle",
                    "hover:bg-surface-hover hover:text-primary-hover",
                    props.class,
                )}
                type="button"
                onClick={open}
                id={props.id}
                aria-label={props.label ?? t("common.help")}
                data-tooltip={props.tooltip ?? props.label ?? t("common.help")}
                aria-haspopup="dialog"
            >
                <Icon name="help" size={20} />
            </Button>
            <Dialog
                dialogRef={ref}
                class={cn(
                    "Help mx-auto mt-5 mb-0 w-[clamp(300px,400px,95vw)] font-normal whitespace-normal",
                    props.wide &&
                        "help-dialog-wide min-[700px]:w-[min(720px,90vw)]",
                    props.dialogClass,
                )}
            >
                <div class="help-content w-full font-sans text-base leading-normal font-normal tracking-normal not-italic">
                    {props.children}
                </div>
            </Dialog>
        </>
    );
}
