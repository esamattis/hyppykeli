import { FieldHelp, FormField } from "#app/shared/FormFields.tsx";
import { WindArrow } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";

interface DirectionFieldProps {
    id: string;
    direction: number;
    onChange: (direction: number) => void;
}

export function DirectionField({
    id,
    direction,
    onChange,
}: DirectionFieldProps) {
    // WindArrow takes the origin; jump run direction is the ground track.
    const arrowOrigin = (direction + 180) % 360;

    return (
        <FormField
            id={id}
            label={t("settings.jumpRunDirection")}
            class="direction-field"
            labelClassName="setting-label"
            help={
                <FieldHelp title={t("settings.jumpRunDirection")} wide={true}>
                    <p>{t("settings.jumpRunDirectionHelp")}</p>
                </FieldHelp>
            }
        >
            <span class="direction-row">
                <input
                    type="range"
                    id={id}
                    aria-label={t("settings.jumpRunDirection")}
                    min="0"
                    max="360"
                    step="1"
                    value={direction}
                    onInput={(event) =>
                        onChange(Number(event.currentTarget.value))
                    }
                />
                <span class="direction-reading text-rem-0-8">
                    <WindArrow direction={arrowOrigin} />
                    <output class="direction-value">
                        {Math.round(direction)}°
                    </output>
                </span>
            </span>
        </FormField>
    );
}
