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

export function Title() {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const [nameDraft, setNameDraft] = useState("");
    const dialogTitleId = useId();

    const openNameEditor = () => {
        setNameDraft(QUERY_PARAMS.value.name?.trim() || NAME.value);
        dialogRef.current?.showModal();
        inputRef.current?.focus();
        inputRef.current?.select();
    };

    const saveName = (event: SubmitEvent) => {
        event.preventDefault();
        navigateQs({ name: nameDraft.trim() || undefined });
        dialogRef.current?.close();
    };

    const time = LATEST_OBSERVATION.value?.time;
    const temperature = LATEST_OBSERVATION.value?.temperature;

    const temps = isNullish(temperature)
        ? null
        : {
              1: temperature - 6.5 * 1,
              2: temperature - 6.5 * 2,
              3: temperature - 6.5 * 3,
              4: temperature - 6.5 * 4,
          };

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
                            onClick={openNameEditor}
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
                    {temps ? (
                        <span>
                            <span class="nowrap">
                                {t(
                                    "title.groundTemperature",
                                    temperature?.toFixed(0) ?? "",
                                )}
                            </span>{" "}
                            <span class="nowrap">
                                {t(
                                    "title.altitudeTemperature",
                                    temps[4].toFixed(0),
                                )}
                            </span>
                            <Help>
                                <p>{t("title.temperatureHelp")}</p>
                                <ul>
                                    <li>1km {temps[1].toFixed(1)}°C</li>
                                    <li>2km {temps[2].toFixed(1)}°C</li>
                                    <li>3km {temps[3].toFixed(1)}°C</li>
                                    <li>4km {temps[4].toFixed(1)}°C</li>
                                </ul>
                                <p>
                                    <FromNow date={time} />
                                </p>
                            </Help>
                        </span>
                    ) : null}
                </span>
            </h1>
            <Dialog
                class="TitleDialog"
                dialogRef={dialogRef}
                labelledBy={dialogTitleId}
            >
                <div>
                    <h2 id={dialogTitleId}>{t("title.edit")}</h2>
                    <form onSubmit={saveName}>
                        <FormField
                            id={`${dialogTitleId}-name`}
                            label={t("menu.namePrompt")}
                            layout="stacked"
                            class="name-field"
                        >
                            <input
                                id={`${dialogTitleId}-name`}
                                ref={inputRef}
                                name="name"
                                type="text"
                                value={nameDraft}
                                onInput={(event) =>
                                    setNameDraft(event.currentTarget.value)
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
        </>
    );
}
