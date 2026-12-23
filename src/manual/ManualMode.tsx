import "./ManualMode.css";
import { Button } from "#app/shared/Button.tsx";
import { ClearableInput, FormField } from "#app/shared/FormFields.tsx";
import { QUERY_PARAMS, navigateQs } from "#app/state/query.ts";
import { ManualWindTable } from "#app/manual/ManualWindTable.tsx";
import {
    currentUpperWinds,
    serializeUpperWinds,
} from "#app/manual/windInputs.ts";
import { Dialog } from "#app/shared/Dialog.tsx";
import { t } from "#app/i18n/index.ts";
import { parseMetarMessages } from "#app/weather/metarMessages.ts";
import {
    LATEST_OBSERVATION,
    LIVE_OBSERVATIONS,
    METARS,
    OBSERVATIONS,
} from "#app/weather/state.ts";
import {
    MANUAL_ACTIVE,
    parseGroundObservations,
} from "#app/manual/overrides.ts";
import { useId, useImperativeHandle, useRef, useState } from "preact/hooks";
import type { QueryParams } from "#app/state/query.ts";
import type { ManualObservation } from "#app/manual/overrides.ts";
import type { RefObject, JSX } from "preact";

type ManualKey = Extract<keyof QueryParams, `MANUAL_${string}`>;

interface ManualObservationInput {
    gust: string;
    speed: string;
    direction: string;
    age: number;
}

export interface ManualModeHandle {
    open: () => void;
}

function observationFieldNames(count: number) {
    return Array.from({ length: count }, (_, index) =>
        ["gust", "speed", "direction"].map(
            (key) => `MANUAL_ground_obs_${index}_${key}`,
        ),
    ).flat();
}

function toObservationInputs(observations: ManualObservation[]) {
    return observations.map(({ gust, speed, direction, age }) => ({
        gust: gust !== undefined && gust >= 0 ? gust.toString() : "",
        speed: speed !== undefined && speed >= 0 ? speed.toString() : "",
        direction: direction?.toString() ?? "",
        age,
    }));
}

function currentGroundObservations(
    now: number = Date.now(),
    useManual: boolean = true,
) {
    const saved = useManual
        ? parseGroundObservations(QUERY_PARAMS.value.MANUAL_ground_obs)
        : undefined;
    let recent: ManualObservation[] = (
        useManual ? OBSERVATIONS.value : LIVE_OBSERVATIONS.value
    )
        .filter((observation) => {
            const age = now - observation.time.getTime();
            return age >= 0 && age <= 60 * 60 * 1000;
        })
        .map((observation) => ({
            ...observation,
            age: Math.round((now - observation.time.getTime()) / 6000) / 10,
        }));
    if (!recent.length) {
        // Provide an editable hour even when the station has no recent data.
        recent = Array.from({ length: 7 }, (_, index) => ({
            age: index * 10,
        }));
    }
    if (saved) {
        const merged = OBSERVATIONS.value;
        recent = saved.map((row, index) => ({
            ...merged[index],
            ...row,
            gust: row.gust ?? merged[index]?.gust,
            speed: row.speed ?? merged[index]?.speed,
            direction: row.direction ?? merged[index]?.direction,
        }));
    }
    return toObservationInputs(recent);
}

function serializeObservations(observations: ManualObservationInput[]) {
    return (
        observations
            .map(({ gust, speed, direction, age }) =>
                [gust.trim(), speed.trim(), direction.trim(), age].join(","),
            )
            .join(";") || undefined
    );
}

function clearOverrides() {
    navigateQs(
        Object.fromEntries(
            Object.entries(QUERY_PARAMS.value).filter(
                ([key]) => !key.startsWith("MANUAL_"),
            ),
        ),
        { mode: "replace" },
    );
}

function formatQueryParams(params: QueryParams) {
    return JSON.stringify(
        Object.fromEntries(
            Object.entries(params).map(([key, value]) => {
                if (key.startsWith("map_") && value) {
                    try {
                        return [key, JSON.parse(value)];
                    } catch {}
                }
                return [key, value];
            }),
        ),
        null,
        2,
    );
}

export function ManualBanner({ onEdit }: { onEdit: () => void }) {
    if (!MANUAL_ACTIVE.value) return null;
    return (
        <aside class="ManualBanner developer-banner py-3 px-4" role="status">
            <span>
                <strong>{t("manual.active")}</strong> {t("manual.manualValues")}
            </span>
            <div class="developer-banner-actions">
                <Button
                    type="button"
                    aria-haspopup="dialog"
                    aria-controls="developer-mode"
                    onClick={onEdit}
                >
                    {t("manual.edit")}
                </Button>
                <Button type="button" onClick={clearOverrides}>
                    {t("manual.restore")}
                </Button>
            </div>
        </aside>
    );
}

export function ManualMode(props: {
    onOpen: () => void;
    editorRef: RefObject<ManualModeHandle>;
}) {
    const fieldId = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [values, setValues] = useState({} as QueryParams);
    const [error, setError] = useState("");
    const [status, setStatus] = useState("");
    const [copyUrl, setCopyUrl] = useState("");
    const [observations, setObservations] = useState<ManualObservationInput[]>(
        [],
    );
    const [observationsEdited, setObservationsEdited] = useState(false);

    const [windSession, setWindSession] = useState(0);

    const [defaultFields, setDefaultFields] = useState(
        new Set() as Set<string>,
    );

    function inputValues(name: string, value: string, decimals: number = 0) {
        return defaultFields.has(name)
            ? {
                  value: "",
                  placeholder: value
                      ? Number(value).toFixed(decimals)
                      : undefined,
              }
            : { value };
    }

    function open() {
        setValues({ ...QUERY_PARAMS.value });
        setError("");
        setStatus("");
        setCopyUrl("");
        const now = Date.now();
        const ground = currentGroundObservations(now);
        setDefaultFields(
            new Set(
                observationFieldNames(ground.length).filter((name) => {
                    const [, index, key] =
                        name.match(
                            /MANUAL_ground_obs_(\d+)_(gust|speed|direction)/,
                        ) ?? [];
                    const row = parseGroundObservations(
                        QUERY_PARAMS.value.MANUAL_ground_obs,
                    )?.[Number(index)];
                    return (
                        !row ||
                        row[key as "gust" | "speed" | "direction"] === undefined
                    );
                }),
            ),
        );
        setWindSession((session) => session + 1);
        setObservations(ground);
        setObservationsEdited(false);
        dialogRef.current?.showModal();
        props.onOpen();
    }

    useImperativeHandle(props.editorRef, () => ({ open }));

    function editObservation(
        index: number,
        key: "gust" | "speed" | "direction",
        value: string,
    ) {
        const name = `MANUAL_ground_obs_${index}_${key}`;
        const defaults = new Set(defaultFields);
        if (value) defaults.delete(name);
        else defaults.add(name);
        setDefaultFields(defaults);
        const live =
            currentGroundObservations(undefined, false)[index]?.[key] ?? "";
        const edited = observations.map((row, rowIndex) =>
            rowIndex === index ? { ...row, [key]: value || live } : row,
        );
        setObservations(edited);
        setObservationsEdited(true);
        setStatus("");
        setCopyUrl("");
        applyValues(values, edited, true, defaults);
    }

    function resetOverrides(params: QueryParams) {
        navigateQs(params, { replace: true });
        setValues({ ...values, ...params });
        setError("");
        setStatus("");
        setCopyUrl("");
    }

    function resetGroundObservations() {
        resetOverrides({
            MANUAL_ground_obs: undefined,
        });
        const ground = currentGroundObservations();
        setObservations(ground);
        setDefaultFields(
            (fields) =>
                new Set([...fields, ...observationFieldNames(ground.length)]),
        );
        setObservationsEdited(false);
    }

    function captureCurrentValues() {
        const now = Date.now();
        let recent = OBSERVATIONS.value
            .filter((observation) => {
                const age = now - observation.time.getTime();
                return age >= 0 && age <= 60 * 60 * 1000;
            })
            .map((observation) => ({
                ...observation,
                age: Math.round((now - observation.time.getTime()) / 6000) / 10,
            }));
        if (!recent.length && LATEST_OBSERVATION.value) {
            recent = [{ ...LATEST_OBSERVATION.value, age: 0 }];
        }
        const inputs = toObservationInputs(recent);
        const winds = currentUpperWinds(now);
        const captured = {
            MANUAL_ground_obs: serializeObservations(inputs),
            MANUAL_metar: METARS.value?.[0]?.metar,
            MANUAL_upper_winds: serializeUpperWinds(winds),
        };
        navigateQs(captured);
        setValues({ ...QUERY_PARAMS.value });
        setDefaultFields(new Set());
        setObservations(inputs);
        setWindSession((session) => session + 1);
        setObservationsEdited(false);
        setError("");
        setCopyUrl("");
        setStatus(t("manual.saved"));
    }

    async function copyCurrentUrl() {
        if (
            !dialogRef.current?.querySelector("form")?.reportValidity() ||
            !applyValues()
        )
            return;
        try {
            await navigator.clipboard.writeText(location.href);
            setCopyUrl("");
            setStatus(t("manual.copied"));
        } catch {
            setCopyUrl(location.href);
            setStatus(t("manual.copyFailed"));
        }
    }

    function applyValues(
        editedValues: QueryParams = values,
        editedObservations: ManualObservationInput[] = observations,
        groundEdited: boolean = observationsEdited,
        defaults: Set<string> = defaultFields,
    ) {
        if (!dialogRef.current?.querySelector("form")?.checkValidity()) {
            setError(t("manual.windInvalid"));
            return false;
        }
        const metar = editedValues.MANUAL_metar?.trim();
        if (metar) {
            try {
                const parsed = parseMetarMessages([metar])[0];
                if (!parsed || !Number.isFinite(parsed.time.getTime())) {
                    throw new Error("Invalid METAR time");
                }
            } catch {
                setError(t("manual.metarInvalid"));
                return false;
            }
        }
        const overrides = editedObservations.map((row, index) => ({
            ...row,
            ...Object.fromEntries(
                (["gust", "speed", "direction"] as const).map((key) => [
                    key,
                    defaults.has(`MANUAL_ground_obs_${index}_${key}`)
                        ? ""
                        : row[key],
                ]),
            ),
        }));
        const groundObservations = groundEdited
            ? overrides.some((row) => row.gust || row.speed || row.direction)
                ? serializeObservations(overrides)
                : undefined
            : editedValues.MANUAL_ground_obs;
        if (
            groundObservations &&
            !parseGroundObservations(groundObservations)
        ) {
            setError(t("manual.observationsInvalid"));
            return false;
        }
        const params = {
            MANUAL_metar: metar || undefined,
            MANUAL_ground_obs: groundObservations,
        };
        if (
            Object.entries(params).some(
                ([key, value]) =>
                    QUERY_PARAMS.value[key as ManualKey] !== value,
            )
        ) {
            navigateQs(params, { replace: true });
        }
        setError("");
        return true;
    }

    return (
        <>
            <div class="ManualMode developer-controls">
                <Button
                    type="button"
                    aria-haspopup="dialog"
                    aria-controls="developer-mode"
                    onClick={open}
                >
                    {t("manual.title")}
                </Button>
            </div>
            <Dialog
                class="ManualMode"
                dialogRef={dialogRef}
                id="developer-mode"
                labelledBy="developer-mode-title"
            >
                <h2 id="developer-mode-title">{t("manual.title")}</h2>
                <p>{t("manual.description")}</p>
                <div class="developer-actions mt-5">
                    <Button type="button" onClick={captureCurrentValues}>
                        {t("manual.capture")}
                    </Button>
                    <Button type="button" onClick={copyCurrentUrl}>
                        {t("manual.copyUrl")}
                    </Button>
                    <Button
                        type="button"
                        onClick={() => {
                            clearOverrides();
                            dialogRef.current?.close();
                        }}
                    >
                        {t("manual.clear")}
                    </Button>
                </div>
                <p>{t("manual.immediate")}</p>
                {status && <p role="status">{status}</p>}
                {copyUrl && (
                    <FormField
                        id={`${fieldId}-share`}
                        label={t("manual.shareUrl")}
                        layout="stacked"
                        class="manual-field"
                    >
                        <input
                            id={`${fieldId}-share`}
                            type="text"
                            readOnly={true}
                            value={copyUrl}
                            onFocus={(event) => event.currentTarget.select()}
                        />
                    </FormField>
                )}
                <form onSubmit={(event: SubmitEvent) => event.preventDefault()}>
                    <div class="developer-fields">
                        <FormField
                            id={`${fieldId}-metar`}
                            label={t("manual.metar")}
                            layout="stacked"
                            class="manual-field"
                        >
                            <textarea
                                class="font-mono"
                                id={`${fieldId}-metar`}
                                name="MANUAL_metar"
                                value={values.MANUAL_metar ?? ""}
                                onInput={(
                                    event: JSX.TargetedEvent<HTMLTextAreaElement>,
                                ) => {
                                    const editedValues = {
                                        ...values,
                                        MANUAL_metar: event.currentTarget.value,
                                    };
                                    setValues(editedValues);
                                    setStatus("");
                                    setCopyUrl("");
                                    applyValues(editedValues);
                                }}
                                spellcheck={false}
                            />
                        </FormField>
                    </div>
                    <ManualWindTable
                        refreshKey={windSession}
                        tableClassName="developer-upper-winds"
                        onChange={() => {
                            setStatus("");
                            setCopyUrl("");
                            setError("");
                        }}
                    />
                    <h3 class="ground-observations-title text-rem-0-8 m-0 mt-5">
                        {t("manual.groundTitle")}
                    </h3>
                    <table class="manual-observation-table text-rem-0-8 developer-observations">
                        <thead>
                            <tr>
                                <th
                                    class="text-rem-0-7 font-semibold"
                                    scope="col"
                                >
                                    {t("manual.minutesAgo")}
                                </th>
                                <th
                                    class="text-rem-0-7 font-semibold"
                                    scope="col"
                                >
                                    {t("weather.gustUnit")}
                                </th>
                                <th
                                    class="text-rem-0-7 font-semibold"
                                    scope="col"
                                >
                                    {t("manual.meanWindUnit")}
                                </th>
                                <th
                                    class="text-rem-0-7 font-semibold"
                                    scope="col"
                                >
                                    {t("manual.directionUnit")}
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {observations.map((observation, index) => (
                                <tr>
                                    <th scope="row">{observation.age}</th>
                                    {(
                                        ["gust", "speed", "direction"] as const
                                    ).map((key) => {
                                        const label = {
                                            gust: t("weather.gust"),
                                            speed: t("manual.meanWind"),
                                            direction: t("weather.direction"),
                                        }[key];
                                        return (
                                            <td>
                                                <ClearableInput
                                                    name={`MANUAL_ground_obs_${index}_${key}`}
                                                    type="number"
                                                    label={`${label}, ${observation.age} min sitten`}
                                                    onClear={() =>
                                                        editObservation(
                                                            index,
                                                            key,
                                                            "",
                                                        )
                                                    }
                                                    aria-label={`${label}, ${observation.age} min sitten`}
                                                    min={
                                                        key === "direction"
                                                            ? -1
                                                            : 0
                                                    }
                                                    max={
                                                        key === "direction"
                                                            ? 360
                                                            : undefined
                                                    }
                                                    step="any"
                                                    {...inputValues(
                                                        `MANUAL_ground_obs_${index}_${key}`,
                                                        observation[key],
                                                        key === "direction"
                                                            ? 0
                                                            : 1,
                                                    )}
                                                    onInput={(event) =>
                                                        editObservation(
                                                            index,
                                                            key,
                                                            event.currentTarget
                                                                .value,
                                                        )
                                                    }
                                                />
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    <div class="ground-table-actions mt-3">
                        <Button type="button" onClick={resetGroundObservations}>
                            {t("manual.resetGroundObservations")}
                        </Button>
                    </div>
                    <p>{t("manual.groundHelp")}</p>
                    {error ? (
                        <p class="developer-error" role="alert">
                            {error}
                        </p>
                    ) : null}
                </form>
                <section
                    class="developer-query mt-6"
                    aria-labelledby="developer-query-title"
                >
                    <h3 id="developer-query-title">
                        {t("manual.queryString")}
                    </h3>
                    <pre class="font-mono text-rem-0-8">
                        {formatQueryParams(QUERY_PARAMS.value)}
                    </pre>
                </section>
            </Dialog>
        </>
    );
}
