import { cn } from "#app/shared/cn.ts";
import { Button } from "#app/shared/Button.tsx";
import { t } from "#app/i18n/index.ts";
import { Icon } from "#app/shared/icons.tsx";
import { useEffect } from "preact/hooks";
import type { RefObject, ComponentChildren } from "preact";

/**
 * Native modal dialog with shared backdrop dismissal and page scroll locking.
 * Scroll locking follows :modal in base.css, including Escape and unmounts.
 */
export function Dialog(props: {
    dialogRef: RefObject<HTMLDialogElement | null>;
    id?: string;
    class?: string;
    labelledBy?: string;
    children?: ComponentChildren;
}) {
    const ref = props.dialogRef;

    useEffect(() => {
        const dialog = ref.current;
        if (!dialog) {
            return;
        }

        const isBackdrop = (event: MouseEvent) => {
            if (event.target !== dialog) {
                return false;
            }

            const { left, right, top, bottom } = dialog.getBoundingClientRect();
            return (
                event.clientX < left ||
                event.clientX > right ||
                event.clientY < top ||
                event.clientY > bottom
            );
        };

        let startedOnBackdrop = false;

        const onPointerDown = (event: PointerEvent) => {
            startedOnBackdrop = isBackdrop(event);
        };

        const onClick = (event: MouseEvent) => {
            if (startedOnBackdrop && isBackdrop(event)) {
                dialog.close();
            }

            startedOnBackdrop = false;
        };

        dialog.addEventListener("pointerdown", onPointerDown);
        dialog.addEventListener("click", onClick);
        return () => {
            dialog.removeEventListener("pointerdown", onPointerDown);
            dialog.removeEventListener("click", onClick);
        };
    }, [ref]);

    return (
        <dialog
            ref={ref}
            id={props.id}
            class={cn("Dialog pr-14", props.class)}
            aria-labelledby={props.labelledBy}
        >
            <div class="dialog-controls sticky -top-4 z-1 -mt-4 mb-4 h-0">
                <Button
                    class="dialog-close absolute top-0 -right-12 inline-flex size-10 items-center justify-center rounded-full border-0 bg-surface p-2 text-text hover:bg-surface-hover hover:text-primary-hover"
                    type="button"
                    aria-label={t("common.close")}
                    data-tooltip={t("common.close")}
                    onClick={() => ref.current?.close()}
                >
                    <Icon name="close" size={24} />
                </Button>
            </div>
            {props.children}
        </dialog>
    );
}
