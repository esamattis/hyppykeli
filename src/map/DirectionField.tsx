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
            class="direction-field col-span-full grid-cols-1"
            labelClassName="setting-label"
            help={
                <FieldHelp title={t("settings.jumpRunDirection")} wide={true}>
                    <p>{t("settings.jumpRunDirectionHelp")}</p>
                </FieldHelp>
            }
        >
            <span class="direction-row flex items-center gap-3">
                <input
                    type="range"
                    class="min-w-0 flex-1"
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
                <span class="direction-reading inline-flex min-w-[6ch] items-center gap-1.5 text-xs whitespace-nowrap">
                    <WindArrow direction={arrowOrigin} />
                    <output class="direction-value tabular-nums">
                        {Math.round(direction)}°
                    </output>
                </span>
            </span>
        </FormField>
    );
}
