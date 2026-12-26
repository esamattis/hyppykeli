import { Button } from "#app/shared/Button.tsx";
import { FormField } from "#app/shared/FormFields.tsx";
import { Dialog } from "#app/shared/Dialog.tsx";
import { FromNow } from "#app/shared/FromNow.tsx";
import { Help } from "#app/shared/Help.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { isNullish } from "#app/shared/values.ts";
import { t } from "#app/i18n/index.ts";
import { LATEST_OBSERVATION, NAME } from "#app/weather/state.ts";
import {
    DROPZONE_ELEVATION,
    QUERY_PARAMS,
    navigateQs,
} from "#app/state/query.ts";
import { useId, useRef, useState } from "preact/hooks";

/** Degrees Celsius the air cools per kilometre of height. */
const LAPSE_RATE_PER_KM = 6.5;

const ALTITUDES_KM = [1, 2, 3, 4];

/** Ground temperature with an estimate of the temperatures aloft. */
function Temperatures({ ground, time }: { ground: number; time?: Date }) {
    const temperatureAt = (km: number) => ground - LAPSE_RATE_PER_KM * km;

    return (
        <span>
            <span class="nowrap whitespace-nowrap">
                {t("title.groundTemperature", ground.toFixed(0))}
            </span>{" "}
            <span class="nowrap whitespace-nowrap">
                {t("title.altitudeTemperature", temperatureAt(4).toFixed(0))}
            </span>
            <Help>
                <p>{t("title.temperatureHelp")}</p>
                <ul>
                    {ALTITUDES_KM.map((km) => (
                        <li>
                            {`${km}km `}
                            {temperatureAt(km).toFixed(1)}°C
                        </li>
                    ))}
                </ul>
                <p>
                    <FromNow date={time} />
                </p>
            </Help>
        </span>
    );
}

/** Draft state of the dropzone name dialog. */
function useNameEditor() {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const [nameDraft, setNameDraft] = useState("");
    const titleId = useId();

    const open = () => {
        setNameDraft(QUERY_PARAMS.value.name?.trim() || NAME.value);
        dialogRef.current?.showModal();
        inputRef.current?.focus();
        inputRef.current?.select();
    };

    const save = (event: SubmitEvent) => {
        event.preventDefault();
        navigateQs({ name: nameDraft.trim() || undefined });
        dialogRef.current?.close();
    };

    return {
        dialogRef,
        inputRef,
        nameDraft,
        setNameDraft,
        titleId,
        open,
        save,
    };
}

function NameDialog({ editor }: { editor: ReturnType<typeof useNameEditor> }) {
    const inputId = `${editor.titleId}-name`;

    return (
        <Dialog
            class="TitleDialog w-[min(420px,calc(100vw-24px))]"
            dialogRef={editor.dialogRef}
            labelledBy={editor.titleId}
        >
            <div>
                <h2 class="mt-0" id={editor.titleId}>
                    {t("title.edit")}
                </h2>
                <form onSubmit={editor.save}>
                    <FormField
                        id={inputId}
                        label={t("menu.namePrompt")}
                        layout="stacked"
                        class="name-field gap-2"
                    >
                        <input
                            class="w-full min-w-0"
                            id={inputId}
                            ref={editor.inputRef}
                            name="name"
                            type="text"
                            value={editor.nameDraft}
                            onInput={(event) =>
                                editor.setNameDraft(event.currentTarget.value)
                            }
                        />
                    </FormField>
                    <p class="name-hint text-sm text-muted">
                        {t("title.emptyName")}
                    </p>
                    <div class="name-actions mt-5 flex justify-end">
                        <Button type="submit">{t("common.save")}</Button>
                    </div>
                </form>
            </div>
        </Dialog>
    );
}

export function Title() {
    const nameEditor = useNameEditor();
    const time = LATEST_OBSERVATION.value?.time;
    const temperature = LATEST_OBSERVATION.value?.temperature;

    return (
        <>
            <h1
                id="title"
                class="Title m-0 flex w-full max-w-full min-w-0 flex-1 flex-wrap items-baseline gap-x-3 pl-2 [word-break:break-word]"
            >
                <span class="title-details max-w-full min-w-0">
                    <span class="title-name-row flex items-start">
                        <span class="title-name block min-w-0">{NAME}</span>
                        <Button
                            class="edit-name relative top-1 inline-flex size-6 flex-none items-center justify-center rounded-full border-0 bg-transparent p-1 hover:bg-surface-hover hover:text-primary-hover"
                            type="button"
                            aria-label={t("title.edit")}
                            data-tooltip={t("title.edit")}
                            aria-haspopup="dialog"
                            onClick={nameEditor.open}
                        >
                            <Icon name="pen" size={12} />
                        </Button>
                    </span>
                    <span class="title-elevation hidden desktop:block text-sm font-normal tracking-normal text-muted">
                        {t(
                            "title.elevation",
                            String(Math.round(DROPZONE_ELEVATION.value)),
                        )}
                    </span>
                </span>
                <span class="title-temp block min-w-0 shrink-0 font-mono text-[0.65em] tracking-normal whitespace-nowrap text-muted max-desktop:text-sm">
                    {isNullish(temperature) ? null : (
                        <Temperatures ground={temperature} time={time} />
                    )}
                </span>
            </h1>
            <NameDialog editor={nameEditor} />
        </>
    );
}
