import "./ManualWindTable.css";
import { Button } from "#app/shared/Button.tsx";
import { ClearableInput } from "#app/shared/FormFields.tsx";
import {
    QUERY_PARAMS,
    DROPZONE_ELEVATION,
    navigateQs,
} from "#app/state/query.ts";
import { OM_DATA } from "#app/weather/state.ts";
import { parseUpperWinds } from "#app/manual/overrides.ts";
import {
    currentUpperWinds,
    currentUpperWindsFromForecast,
    serializeUpperWinds,
} from "#app/manual/windInputs.ts";
import { t } from "#app/i18n/index.ts";
import { useEffect, useRef, useState } from "preact/hooks";

function currentInputs() {
    const winds = currentUpperWinds();
    const saved = parseUpperWinds(QUERY_PARAMS.value.MANUAL_upper_winds);
    const keys = ["height", "speed", "direction"] as const;
    const defaults = new Set(
        winds.flatMap((_, index) => {
            const row = saved?.[index];
            return keys
                .filter((key) => !row || !row[key])
                .map((key) => `MANUAL_upper_winds_${index}_${key}`);
        }),
    );
    return { winds, defaults };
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
        if (manual !== lastApplied.current) refresh();
    }, [manual]);

    function inputValues(name: string, value: string, decimals: number = 0) {
        return inputs.defaults.has(name)
            ? {
                  value: "",
                  placeholder: value
                      ? Number(value).toFixed(decimals)
                      : undefined,
              }
            : { value };
    }

    function editUpperWind(
        index: number,
        key: "height" | "speed" | "direction",
        value: string,
    ) {
        const name = `MANUAL_upper_winds_${index}_${key}`;
        const defaults = new Set(inputs.defaults);
        if (value) defaults.delete(name);
        else defaults.add(name);
        const live = currentUpperWindsFromForecast()[index]?.[key] ?? "";
        const edited = upperWinds.map((wind, i) =>
            i === index ? { ...wind, [key]: value || live } : wind,
        );
        setInputs({ winds: edited, defaults });
        onChange?.();
        const overrides = edited.map((wind, index) => ({
            ...wind,
            ...Object.fromEntries(
                (["height", "speed", "direction"] as const).map((key) => [
                    key,
                    defaults.has(`MANUAL_upper_winds_${index}_${key}`)
                        ? ""
                        : wind[key],
                ]),
            ),
        }));
        const serialized = overrides.some(
            (wind) => wind.height || wind.speed || wind.direction,
        )
            ? serializeUpperWinds(overrides)
            : undefined;
        if (
            (serialized && !parseUpperWinds(serialized)) ||
            !Array.from(
                sectionRef.current?.querySelectorAll("input") ?? [],
            ).every((input) => input.checkValidity())
        ) {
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

    return (
        <section
            class="ManualWindTable manual-wind-editor mt-4"
            ref={sectionRef}
        >
            <h3 class="text-rem-0-8 m-0">{t("manual.upperTitle")}</h3>
            <table
                class={`manual-observation-table text-rem-0-8 manual-wind-table ${tableClassName}`}
            >
                <thead>
                    <tr>
                        <th class="text-rem-0-7 font-semibold" scope="col">
                            hPa
                        </th>
                        <th class="text-rem-0-7 font-semibold" scope="col">
                            {t("manual.altitude")}
                        </th>
                        <th class="text-rem-0-7 font-semibold" scope="col">
                            {t("manual.meanWindUnit")}
                        </th>
                        <th class="text-rem-0-7 font-semibold" scope="col">
                            {t("manual.directionUnit")}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {upperWinds.map((wind, index) => {
                        const height = wind.height;
                        return (
                            <tr>
                                <th scope="row">{wind.pressure}</th>
                                <td>
                                    <ClearableInput
                                        name={`MANUAL_upper_winds_${index}_height`}
                                        id={
                                            idPrefix
                                                ? `${idPrefix}-MANUAL_upper_winds_${index}_height`
                                                : undefined
                                        }
                                        type="number"
                                        label={`${t("manual.altitude")}, ${index + 1}`}
                                        onClear={() =>
                                            editUpperWind(index, "height", "")
                                        }
                                        aria-label={`${t("manual.altitude")}, ${index + 1}`}
                                        step="any"
                                        {...inputValues(
                                            `MANUAL_upper_winds_${index}_height`,
                                            height ?? "",
                                        )}
                                        onInput={(event) =>
                                            editUpperWind(
                                                index,
                                                "height",
                                                event.currentTarget.value,
                                            )
                                        }
                                    />
                                </td>
                                {(["speed", "direction"] as const).map(
                                    (key) => (
                                        <td>
                                            <ClearableInput
                                                name={`MANUAL_upper_winds_${index}_${key}`}
                                                id={
                                                    idPrefix
                                                        ? `${idPrefix}-MANUAL_upper_winds_${index}_${key}`
                                                        : undefined
                                                }
                                                type="number"
                                                label={`${key === "speed" ? t("manual.meanWind") : t("weather.direction")}, ${height ? `${height} m` : index + 1}`}
                                                onClear={() =>
                                                    editUpperWind(
                                                        index,
                                                        key,
                                                        "",
                                                    )
                                                }
                                                aria-label={`${key === "speed" ? t("manual.meanWind") : t("weather.direction")}, ${height ? `${height} m` : index + 1}`}
                                                min={0}
                                                max={
                                                    key === "direction"
                                                        ? 360
                                                        : undefined
                                                }
                                                step="any"
                                                {...inputValues(
                                                    `MANUAL_upper_winds_${index}_${key}`,
                                                    wind[key],
                                                    key === "speed" ? 1 : 0,
                                                )}
                                                onInput={(event) =>
                                                    editUpperWind(
                                                        index,
                                                        key,
                                                        event.currentTarget
                                                            .value,
                                                    )
                                                }
                                            />
                                        </td>
                                    ),
                                )}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
            <div class="wind-table-actions mt-3">
                <Button type="button" onClick={resetUpperWinds}>
                    {t("manual.resetUpperWinds")}
                </Button>
            </div>
            {error && (
                <p class="developer-error" role="alert">
                    {error}
                </p>
            )}
            <p>{t("manual.upperHelp")}</p>
            {explainDrift && <p>{t("manual.driftHelp")}</p>}
            {upperWinds.some(
                (wind) => wind.height && Number(wind.height) <= 0,
            ) && <p>{t("manual.belowGroundHelp")}</p>}
        </section>
    );
}
