import { DROPZONE_ELEVATION } from "#app/state/query.ts";
import { useState } from "preact/hooks";
import type { JumpRunSettings, JumpRunJumper } from "#app/map/types.ts";

/** Input texts, which may be incomplete or invalid while the user types. */
export type JumperDraft = Record<keyof JumpRunJumper, string>;

export type SettingsDraft = ReturnType<typeof createSettingsDraft>;

function createSettingsDraft(settings: JumpRunSettings) {
    const wingsuitDescentRateKmh = settings.wingsuitDescentRateMps * 3.6;

    return {
        elevation: String(DROPZONE_ELEVATION.value),
        exitHeight: String(settings.exitHeight),
        speedKmh: String(settings.speedKmh),
        separationSeconds: String(settings.separationSeconds),
        wingsuitGlideRatio: String(settings.wingsuitGlideRatio),
        // Rounding hides the floating point error of the unit conversion.
        wingsuitDescentRateKmh: String(
            Number(wingsuitDescentRateKmh.toFixed(6)),
        ),
        canopyGlideRatio: String(settings.canopyGlideRatio),
        canopyDescentRateMps: String(settings.canopyDescentRateMps),
    };
}

function createJumperDraft(jumper: JumpRunJumper): JumperDraft {
    return {
        openingHeight: String(jumper.openingHeight),
        speedKmh: String(jumper.speedKmh),
    };
}

export function useSettingsDraft(settings: JumpRunSettings) {
    // Not a lazy initializer: reading the elevation signal on every render
    // keeps the component subscribed to it.
    const [draft, setDraft] = useState(createSettingsDraft(settings));

    const setField = (field: keyof SettingsDraft, value: string) => {
        setDraft((current) => ({ ...current, [field]: value }));
    };

    const reset = () => {
        setDraft(createSettingsDraft(settings));
    };

    return { draft, setField, reset };
}

export function useJumperDrafts(
    jumpers: JumpRunJumper[],
    nextJumper: JumpRunJumper,
) {
    const [nextDraft, setNextDraft] = useState(createJumperDraft(nextJumper));
    const [drafts, setDrafts] = useState<JumperDraft[]>([]);

    const setNextField = (field: keyof JumpRunJumper, value: string) => {
        setNextDraft((current) => ({ ...current, [field]: value }));
    };

    const setField = (
        index: number,
        field: keyof JumpRunJumper,
        value: string,
    ) => {
        setDrafts((current) =>
            current.map((draft, i) =>
                i === index ? { ...draft, [field]: value } : draft,
            ),
        );
    };

    const add = () => {
        setDrafts((current) => [...current, createJumperDraft(nextJumper)]);
    };

    const remove = (index: number) => {
        setDrafts((current) => current.filter((_, i) => i !== index));
    };

    const reset = () => {
        setNextDraft(createJumperDraft(nextJumper));
        setDrafts(jumpers.map(createJumperDraft));
    };

    return { nextDraft, drafts, setNextField, setField, add, remove, reset };
}
