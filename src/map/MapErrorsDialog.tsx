import { Dialog } from "#app/shared/Dialog.tsx";
import { t } from "#app/i18n/index.ts";
import type { RefObject } from "preact";

interface MapErrorsDialogProps {
    dialogRef: RefObject<HTMLDialogElement | null>;
    titleId: string;
    errors: string[];
}

export function MapErrorsDialog({
    dialogRef,
    titleId,
    errors,
}: MapErrorsDialogProps) {
    return (
        <Dialog
            id="map-errors-dialog"
            dialogRef={dialogRef}
            labelledBy={titleId}
        >
            <h2 id={titleId}>{t("toolbar.errors")}</h2>
            <ul
                class="error-dialog-list m-0 grid list-none gap-2 p-0"
                role="alert"
            >
                {errors.map((error) => (
                    <li>{error}</li>
                ))}
            </ul>
        </Dialog>
    );
}
