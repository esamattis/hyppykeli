import "./Title.css";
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
            <span class="nowrap">
                {t("title.groundTemperature", ground.toFixed(0))}
            </span>{" "}
            <span class="nowrap">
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
            class="TitleDialog"
            dialogRef={editor.dialogRef}
            labelledBy={editor.titleId}
        >
            <div>
                <h2 id={editor.titleId}>{t("title.edit")}</h2>
                <form onSubmit={editor.save}>
                    <FormField
                        id={inputId}
                        label={t("menu.namePrompt")}
                        layout="stacked"
                        class="name-field"
                    >
                        <input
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
                    <p class="name-hint text-rem-0-85">
                        {t("title.emptyName")}
                    </p>
                    <div class="name-actions mt-5">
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
            <h1 id="title" class="Title m-0 pl-2">
                <span class="title-details">
                    <span class="title-name-row">
                        <span class="title-name">{NAME}</span>
                        <Button
                            class="edit-name p-1"
                            type="button"
                            aria-label={t("title.edit")}
                            data-tooltip={t("title.edit")}
                            aria-haspopup="dialog"
                            onClick={nameEditor.open}
                        >
                            <Icon name="pen" size={12} />
                        </Button>
                    </span>
                    <span class="title-elevation text-rem-0-75 font-normal">
                        {t(
                            "title.elevation",
                            String(Math.round(DROPZONE_ELEVATION.value)),
                        )}
                    </span>
                </span>
                <span class="title-temp text-em-0-65 mobile:text-rem-1-15 font-mono">
                    {isNullish(temperature) ? null : (
                        <Temperatures ground={temperature} time={time} />
                    )}
                </span>
            </h1>
            <NameDialog editor={nameEditor} />
        </>
    );
}
