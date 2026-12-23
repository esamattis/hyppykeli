import { cn } from "#app/shared/cn.ts";
import {
    CELL,
    COLUMN_HEADING,
    ROW_HEADING,
    TABLE,
} from "#app/shared/tableStyles.ts";
import { ClearableInput } from "#app/shared/FormFields.tsx";
import { t } from "#app/i18n/index.ts";
import { draftFieldName, draftInputValues } from "#app/manual/draftFields.ts";
import { GROUND_KEYS, GROUND_PREFIX } from "#app/manual/groundInputs.ts";
import type {
    GroundKey,
    ManualObservationInput,
} from "#app/manual/groundInputs.ts";

type EditObservation = (index: number, key: GroundKey, value: string) => void;

function inputLabel(key: GroundKey) {
    switch (key) {
        case "gust":
            return t("weather.gust");
        case "speed":
            return t("manual.meanWind");
        case "direction":
            return t("weather.direction");
    }
}

function GroundInput({
    observation,
    index,
    field,
    defaults,
    onEdit,
}: {
    observation: ManualObservationInput;
    index: number;
    field: GroundKey;
    defaults: Set<string>;
    onEdit: EditObservation;
}) {
    const name = draftFieldName(GROUND_PREFIX, index, field);
    const label = `${inputLabel(field)}, ${t("manual.observationAge", observation.age)}`;
    const isDirection = field === "direction";

    return (
        <ClearableInput
            name={name}
            compact={true}
            inputClass="pl-1"
            type="number"
            label={label}
            onClear={() => onEdit(index, field, "")}
            aria-label={label}
            min={isDirection ? -1 : 0}
            max={isDirection ? 360 : undefined}
            step="any"
            {...draftInputValues(
                defaults,
                name,
                observation[field],
                isDirection ? 0 : 1,
            )}
            onInput={(event) => onEdit(index, field, event.currentTarget.value)}
        />
    );
}

export function GroundObservationTable({
    observations,
    defaults,
    onEdit,
}: {
    observations: ManualObservationInput[];
    defaults: Set<string>;
    onEdit: EditObservation;
}) {
    const headings = [
        t("manual.minutesAgo"),
        t("weather.gustUnit"),
        t("manual.meanWindUnit"),
        t("manual.directionUnit"),
    ];

    return (
        <table class={cn(TABLE, "developer-observations")}>
            <thead>
                <tr>
                    {headings.map((heading) => (
                        <th
                            class={cn(COLUMN_HEADING, "first:w-[3.25rem]")}
                            scope="col"
                        >
                            {heading}
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {observations.map((observation, index) => (
                    <tr>
                        <th class={ROW_HEADING} scope="row">
                            {observation.age}
                        </th>
                        {GROUND_KEYS.map((key) => (
                            <td class={CELL}>
                                <GroundInput
                                    observation={observation}
                                    index={index}
                                    field={key}
                                    defaults={defaults}
                                    onEdit={onEdit}
                                />
                            </td>
                        ))}
                    </tr>
                ))}
            </tbody>
        </table>
    );
}
