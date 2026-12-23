import { Button } from "#app/shared/Button.tsx";
import { cn } from "#app/shared/cn.ts";
import {
    CELL,
    COLUMN_HEADING,
    ROW_HEADING,
    TABLE,
} from "#app/shared/tableStyles.ts";
import { ClearableInput } from "#app/shared/FormFields.tsx";
import {
    QUERY_PARAMS,
    DROPZONE_ELEVATION,
    navigateQs,
} from "#app/state/query.ts";
import { OM_DATA } from "#app/weather/state.ts";
import { MANUAL_UPPER_WINDS, parseUpperWinds } from "#app/manual/overrides.ts";
import {
    currentUpperWinds,
    currentUpperWindsFromForecast,
    serializeUpperWinds,
} from "#app/manual/windInputs.ts";
import {
    blankDefaultFields,
    draftFieldName,
    draftInputValues,
    updateDefaults,
} from "#app/manual/draftFields.ts";
import { t } from "#app/i18n/index.ts";
import { useEffect, useRef, useState } from "preact/hooks";
import type { ManualUpperWindInput } from "#app/manual/overrides.ts";

const WIND_KEYS = ["height", "speed", "direction"] as const;
const PREFIX = "MANUAL_upper_winds";

type WindKey = (typeof WIND_KEYS)[number];

function currentInputs() {
    const winds = currentUpperWinds();
    const saved = MANUAL_UPPER_WINDS.value;

    const defaults = new Set(
        winds.flatMap((_, index) => {
            const row = saved?.[index];
            return WIND_KEYS.filter((key) => !row || !row[key]).map((key) =>
                draftFieldName(PREFIX, index, key),
            );
        }),
    );

    return { winds, defaults };
}

/** The upper wind override parameter; none if every field is a default. */
function serializeWindEdits(
    winds: ManualUpperWindInput[],
    defaults: Set<string>,
) {
    const overrides = blankDefaultFields(winds, WIND_KEYS, defaults, PREFIX);

    const hasValues = overrides.some(
        (wind) => wind.height || wind.speed || wind.direction,
    );

    return hasValues ? serializeUpperWinds(overrides) : undefined;
}

function inputLabel(key: WindKey, height: string, index: number) {
    if (key === "height") {
        return `${t("manual.altitude")}, ${index + 1}`;
    }

    const name =
        key === "speed" ? t("manual.meanWind") : t("weather.direction");
    const level = height ? `${height} m` : index + 1;
    return `${name}, ${level}`;
}

function UpperWindInput({
    wind,
    index,
    field,
    defaults,
    idPrefix,
    onEdit,
}: {
    wind: ManualUpperWindInput;
    index: number;
    field: WindKey;
    defaults: Set<string>;
    idPrefix: string;
    onEdit: (index: number, key: WindKey, value: string) => void;
}) {
    const name = draftFieldName(PREFIX, index, field);
    const label = inputLabel(field, wind.height, index);

    return (
        <ClearableInput
            name={name}
            compact={true}
            id={idPrefix ? `${idPrefix}-${name}` : undefined}
            type="number"
            label={label}
            onClear={() => onEdit(index, field, "")}
            aria-label={label}
            min={field === "height" ? undefined : 0}
            max={field === "direction" ? 360 : undefined}
            step="any"
            {...draftInputValues(
                defaults,
                name,
                wind[field],
                field === "speed" ? 1 : 0,
            )}
            onInput={(event) => onEdit(index, field, event.currentTarget.value)}
        />
    );
}

export function ManualWindTable({
    refreshKey,
    tableClassName = "",
    idPrefix = "",
    explainDrift = false,
    onChange,
}: {
    refreshKey?: number;
    tableClassName?: string;
    idPrefix?: string;
    explainDrift?: boolean;
    onChange?: () => void;
}) {
    const sectionRef = useRef<HTMLElement>(null);
    const [inputs, setInputs] = useState(currentInputs);
    const [error, setError] = useState("");
    const manual = QUERY_PARAMS.value.MANUAL_upper_winds;
    const lastApplied = useRef(manual);
    const forecast = OM_DATA.value;
    const elevation = DROPZONE_ELEVATION.value;
    const upperWinds = inputs.winds;

    function refresh() {
        setInputs(currentInputs());
        setError("");
        lastApplied.current = QUERY_PARAMS.value.MANUAL_upper_winds;
    }

    useEffect(() => {
        refresh();
    }, [forecast, elevation, refreshKey]);

    useEffect(() => {
        if (manual !== lastApplied.current) {
            refresh();
        }
    }, [manual]);

    function allInputsValid() {
        const fields = sectionRef.current?.querySelectorAll("input") ?? [];
        return Array.from(fields).every((input) => input.checkValidity());
    }

    function editUpperWind(index: number, key: WindKey, value: string) {
        const name = draftFieldName(PREFIX, index, key);
        const defaults = updateDefaults(inputs.defaults, name, value);

        const live = currentUpperWindsFromForecast()[index]?.[key] ?? "";

        const edited = upperWinds.map((wind, windIndex) =>
            windIndex === index ? { ...wind, [key]: value || live } : wind,
        );

        setInputs({ winds: edited, defaults });
        onChange?.();

        const serialized = serializeWindEdits(edited, defaults);
        const unreadable = serialized && !parseUpperWinds(serialized);
        if (unreadable || !allInputsValid()) {
            setError(t("manual.windInvalid"));
            return;
        }

        setError("");
        lastApplied.current = serialized;
        navigateQs({ MANUAL_upper_winds: serialized }, { replace: true });
    }

    function resetUpperWinds() {
        navigateQs({ MANUAL_upper_winds: undefined }, { replace: true });
        refresh();
        onChange?.();
    }

    const headings = [
        "hPa",
        t("manual.altitude"),
        t("manual.meanWindUnit"),
        t("manual.directionUnit"),
    ];

    const belowGround = upperWinds.some(
        (wind) => wind.height && Number(wind.height) <= 0,
    );

    return (
        <section
            class="ManualWindTable manual-wind-editor mt-4 min-w-0"
            ref={sectionRef}
        >
            <h3 class="text-xs m-0">{t("manual.upperTitle")}</h3>
            <table class={cn(TABLE, "manual-wind-table", tableClassName)}>
                <thead>
                    <tr>
                        {headings.map((heading) => (
                            <th class={COLUMN_HEADING} scope="col">
                                {heading}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {upperWinds.map((wind, index) => (
                        <tr>
                            <th class={ROW_HEADING} scope="row">
                                {wind.pressure}
                            </th>
                            {WIND_KEYS.map((key) => (
                                <td class={CELL}>
                                    <UpperWindInput
                                        wind={wind}
                                        index={index}
                                        field={key}
                                        defaults={inputs.defaults}
                                        idPrefix={idPrefix}
                                        onEdit={editUpperWind}
                                    />
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
            <div class="wind-table-actions mt-3">
                <Button type="button" onClick={resetUpperWinds}>
                    {t("manual.resetUpperWinds")}
                </Button>
            </div>
            {error && (
                <p class="developer-error text-danger" role="alert">
                    {error}
                </p>
            )}
            <p>{t("manual.upperHelp")}</p>
            {explainDrift && <p>{t("manual.driftHelp")}</p>}
            {belowGround && <p>{t("manual.belowGroundHelp")}</p>}
        </section>
    );
}
