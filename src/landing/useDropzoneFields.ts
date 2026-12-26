import { useState } from "preact/hooks";
import type { Dispatch, StateUpdater } from "preact/hooks";
import type { TargetedClipboardEvent, TargetedEvent } from "preact";

const EMPTY_FIELDS = {
    name: "",
    fmisid: "",
    roadsid: "",
    icaocode: "",
    lat: "",
    lon: "",
    elevation: "",
    default_jump_run_direction: "",
    default_jump_group_count: "",
    exitHeight: "",
};

export type DropzoneFieldValues = typeof EMPTY_FIELDS;
export type DropzoneFieldName = keyof DropzoneFieldValues;
export type SetDropzoneFields = Dispatch<StateUpdater<DropzoneFieldValues>>;
export type DropzoneForm = ReturnType<typeof useDropzoneFields>;

/**
 * Drafts of the new dropzone form.
 */
export function useDropzoneFields() {
    const [fields, setFields] = useState(EMPTY_FIELDS);

    function updateField(event: TargetedEvent<HTMLInputElement>) {
        const { name, value } = event.currentTarget;
        setFields((current) => ({ ...current, [name]: value }));
    }

    function clearField(name: DropzoneFieldName) {
        setFields((current) => ({ ...current, [name]: "" }));
    }

    /** Fill both coordinate fields when a "lat, lon" pair is pasted. */
    function pasteCoordinates(event: TargetedClipboardEvent<HTMLInputElement>) {
        const text = event.clipboardData?.getData("text");
        if (!text?.includes(",")) {
            return;
        }

        event.preventDefault();
        const [lat, lon] = text.split(",");

        setFields((current) => ({
            ...current,
            lat: lat?.trim() ?? "",
            lon: lon?.trim() ?? "",
        }));
    }

    return { fields, setFields, updateField, clearField, pasteCoordinates };
}
