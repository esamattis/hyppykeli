import { Button } from "#app/shared/Button.tsx";
import { FormField } from "#app/shared/FormFields.tsx";
import { QUERY_PARAMS, navigateQs } from "#app/state/query.ts";
import { ManualWindTable } from "#app/manual/ManualWindTable.tsx";
import {
    currentUpperWinds,
    serializeUpperWinds,
} from "#app/manual/windInputs.ts";
import {
    blankDefaultFields,
    draftFieldName,
    updateDefaults,
} from "#app/manual/draftFields.ts";
import {
    GROUND_KEYS,
    GROUND_PREFIX,
    currentGroundObservations,
    groundFieldNames,
    lastHourObservations,
    serializeObservations,
    toObservationInputs,
} from "#app/manual/groundInputs.ts";
import { GroundObservationTable } from "#app/manual/GroundObservationTable.tsx";
import { Dialog } from "#app/shared/Dialog.tsx";
import { t } from "#app/i18n/index.ts";
import { parseMetarMessages } from "#app/weather/metarMessages.ts";
import {
    LATEST_OBSERVATION,
    METARS,
    OBSERVATIONS,
} from "#app/weather/state.ts";
import {
    MANUAL_ACTIVE,
    MANUAL_GROUND_OBSERVATIONS,
    parseGroundObservations,
} from "#app/manual/overrides.ts";
import { useId, useImperativeHandle, useRef, useState } from "preact/hooks";
import type { QueryParams } from "#app/state/query.ts";
import type {
    GroundKey,
    ManualObservationInput,
} from "#app/manual/groundInputs.ts";
import type { RefObject, JSX } from "preact";

export interface ManualModeHandle {
    open: () => void;
}

const FIELD_LABEL = "mb-1.5 block text-muted";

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
                    } catch {
                        // Most map_ values are plain text instead of JSON.
                    }
                }

                return [key, value];
            }),
        ),
        null,
        2,
    );
}

function isReadableMetar(metar: string) {
    try {
        const parsed = parseMetarMessages([metar])[0];
        return !!parsed && Number.isFinite(parsed.time.getTime());
    } catch {
        // Failing to parse is the answer; the form tells the user about it.
        return false;
    }
}

/** The ground override parameter for the edited rows; none if all are default. */
function serializeGroundEdits(
    observations: ManualObservationInput[],
    defaults: Set<string>,
) {
    const overrides = blankDefaultFields(
        observations,
        GROUND_KEYS,
        defaults,
        GROUND_PREFIX,
    );

    const hasValues = overrides.some(
        (row) => row.gust || row.speed || row.direction,
    );

    return hasValues ? serializeObservations(overrides) : undefined;
}

/** Fields without a manual value in the URL start as defaults. */
function unsavedGroundFields(count: number) {
    const saved = MANUAL_GROUND_OBSERVATIONS.value;

    const fields = Array.from({ length: count }, (_, index) =>
        GROUND_KEYS.filter((key) => saved?.[index]?.[key] === undefined).map(
            (key) => draftFieldName(GROUND_PREFIX, index, key),
        ),
    ).flat();

    return new Set(fields);
}

export function ManualBanner({ onEdit }: { onEdit: () => void }) {
    if (!MANUAL_ACTIVE.value) {
        return null;
    }

    return (
        <aside
            class="ManualBanner developer-banner mx-4 mt-4 mb-0 flex flex-wrap items-center justify-between gap-3 rounded-panel border-2 border-warning bg-surface px-4 py-3 max-[550px]:mx-3 max-[550px]:mt-3"
            role="status"
        >
            <span>
                <strong>{t("manual.active")}</strong> {t("manual.manualValues")}
            </span>
            <div class="developer-banner-actions flex flex-wrap gap-2">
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
    /** Classes of the button that opens the editor. */
    buttonClass?: string;
    editorRef: RefObject<ManualModeHandle>;
}) {
    const fieldId = useId();
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [values, setValues] = useState<QueryParams>({});
    const [error, setError] = useState("");
    const [status, setStatus] = useState("");
    const [copyUrl, setCopyUrl] = useState("");

    const [observations, setObservations] = useState<ManualObservationInput[]>(
        [],
    );

    const [observationsEdited, setObservationsEdited] = useState(false);

    const [windSession, setWindSession] = useState(0);

    const [defaultFields, setDefaultFields] = useState<Set<string>>(new Set());

    function clearShareStatus() {
        setStatus("");
        setCopyUrl("");
    }

    function open() {
        setValues({ ...QUERY_PARAMS.value });
        setError("");
        clearShareStatus();
        const now = Date.now();
        const ground = currentGroundObservations(now);

        setDefaultFields(unsavedGroundFields(ground.length));
        setWindSession((session) => session + 1);
        setObservations(ground);
        setObservationsEdited(false);
        dialogRef.current?.showModal();
        props.onOpen();
    }

    useImperativeHandle(props.editorRef, () => ({ open }));

    /** Validate the editor and save the METAR and ground rows to the URL. */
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
        if (metar && !isReadableMetar(metar)) {
            setError(t("manual.metarInvalid"));
            return false;
        }

        const groundObservations = groundEdited
            ? serializeGroundEdits(editedObservations, defaults)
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

        const changed =
            QUERY_PARAMS.value.MANUAL_metar !== params.MANUAL_metar ||
            QUERY_PARAMS.value.MANUAL_ground_obs !== params.MANUAL_ground_obs;
        if (changed) {
            navigateQs(params, { replace: true });
        }

        setError("");
        return true;
    }

    function editObservation(index: number, key: GroundKey, value: string) {
        const name = draftFieldName(GROUND_PREFIX, index, key);
        const defaults = updateDefaults(defaultFields, name, value);
        setDefaultFields(defaults);

        const live =
            currentGroundObservations(undefined, false)[index]?.[key] ?? "";

        const edited = observations.map((row, rowIndex) =>
            rowIndex === index ? { ...row, [key]: value || live } : row,
        );

        setObservations(edited);
        setObservationsEdited(true);
        clearShareStatus();
        applyValues(values, edited, true, defaults);
    }

    function editMetar(metar: string) {
        const editedValues = { ...values, MANUAL_metar: metar };

        setValues(editedValues);
        clearShareStatus();
        applyValues(editedValues);
    }

    function resetOverrides(params: QueryParams) {
        navigateQs(params, { replace: true });
        setValues({ ...values, ...params });
        setError("");
        clearShareStatus();
    }

    function resetGroundObservations() {
        resetOverrides({
            MANUAL_ground_obs: undefined,
        });

        const ground = currentGroundObservations();
        setObservations(ground);

        setDefaultFields(
            (fields) =>
                new Set([...fields, ...groundFieldNames(ground.length)]),
        );

        setObservationsEdited(false);
    }

    /** Freeze the shown weather into manual values. */
    function captureCurrentValues() {
        const now = Date.now();

        let recent = lastHourObservations(OBSERVATIONS.value, now);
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
        setDefaultFields(new Set<string>());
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
        ) {
            return;
        }

        try {
            await navigator.clipboard.writeText(location.href);
            setCopyUrl("");
            setStatus(t("manual.copied"));
        } catch (copyError) {
            console.warn("Copying the URL failed", copyError);
            setCopyUrl(location.href);
            setStatus(t("manual.copyFailed"));
        }
    }

    return (
        <>
            <div class="ManualMode developer-controls min-w-0">
                <Button
                    class={props.buttonClass}
                    type="button"
                    aria-haspopup="dialog"
                    aria-controls="developer-mode"
                    onClick={open}
                >
                    {t("manual.title")}
                </Button>
            </div>
            <Dialog
                class="ManualMode max-h-[calc(100dvh-24px)] w-[520px] pr-16"
                dialogRef={dialogRef}
                id="developer-mode"
                labelledBy="developer-mode-title"
            >
                <h2 class="mt-0 mb-3" id="developer-mode-title">
                    {t("manual.title")}
                </h2>
                <p>{t("manual.description")}</p>
                <div class="developer-actions mt-5 flex flex-wrap gap-2.5">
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
                        labelClassName={FIELD_LABEL}
                    >
                        <input
                            class="w-full min-w-0"
                            id={`${fieldId}-share`}
                            type="text"
                            readOnly={true}
                            value={copyUrl}
                            onFocus={(event) => event.currentTarget.select()}
                        />
                    </FormField>
                )}
                <form onSubmit={(event: SubmitEvent) => event.preventDefault()}>
                    <div class="developer-fields grid gap-3.5">
                        <FormField
                            id={`${fieldId}-metar`}
                            label={t("manual.metar")}
                            layout="stacked"
                            class="manual-field"
                            labelClassName={FIELD_LABEL}
                        >
                            <textarea
                                class="min-h-[100px] w-full min-w-0 resize-y font-mono"
                                id={`${fieldId}-metar`}
                                name="MANUAL_metar"
                                value={values.MANUAL_metar ?? ""}
                                onInput={(
                                    event: JSX.TargetedEvent<HTMLTextAreaElement>,
                                ) => editMetar(event.currentTarget.value)}
                                spellcheck={false}
                            />
                        </FormField>
                    </div>
                    <ManualWindTable
                        refreshKey={windSession}
                        tableClassName="developer-upper-winds"
                        onChange={() => {
                            clearShareStatus();
                            setError("");
                        }}
                    />
                    <h3 class="ground-observations-title text-xs m-0 mt-5">
                        {t("manual.groundTitle")}
                    </h3>
                    <GroundObservationTable
                        observations={observations}
                        defaults={defaultFields}
                        onEdit={editObservation}
                    />
                    <div class="ground-table-actions mt-3">
                        <Button type="button" onClick={resetGroundObservations}>
                            {t("manual.resetGroundObservations")}
                        </Button>
                    </div>
                    <p>{t("manual.groundHelp")}</p>
                    {error ? (
                        <p class="developer-error text-danger" role="alert">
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
                    <pre class="mb-0 max-h-80 overflow-auto rounded-sm border border-border bg-surface-soft p-3 font-mono text-xs wrap-anywhere whitespace-pre-wrap">
                        {formatQueryParams(QUERY_PARAMS.value)}
                    </pre>
                </section>
            </Dialog>
        </>
    );
}
