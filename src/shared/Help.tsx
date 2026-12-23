import { cx } from "#app/shared/cx.ts";
import "./Help.css";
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
}) {
    const ref = useRef<HTMLDialogElement>(null);

    const open = () => {
        ref.current?.showModal();
    };

    return (
        <>
            <Button
                class="Help help p-1"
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
                class={cx(
                    "Help",
                    props.wide ? "help-dialog-wide font-normal" : "font-normal",
                )}
            >
                <div class="help-content text-initial font-sans font-initial not-italic Help-end">
                    {props.children}
                </div>
            </Dialog>
        </>
    );
}
