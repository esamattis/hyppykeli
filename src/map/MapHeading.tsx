import { MapHelp } from "#app/map/MapHelp.tsx";
import { t } from "#app/i18n/index.ts";
import { CheckboxField } from "#app/shared/FormFields.tsx";
import { Help } from "#app/shared/Help.tsx";
import { DataSource } from "#app/weather/DataSource.tsx";

export function MapHeading({
    automaticJumpRun,
    onAutomaticJumpRunChange,
    weatherSource,
    jumpRunError,
}: {
    automaticJumpRun: boolean;
    onAutomaticJumpRunChange: (automatic: boolean) => void;
    /** Source of the ground observation, when there is one. */
    weatherSource: string | null;
    jumpRunError: string;
}) {
    return (
        <div class="card-heading">
            <h2>
                {t("map.title")}
                <Help id="map-wind-help" wide={true}>
                    <MapHelp />
                </Help>
            </h2>
            <CheckboxField
                class="automatic-jump-run text-rem-0-8"
                label={t("map.automaticUpdate")}
                checked={automaticJumpRun}
                onCheckedChange={onAutomaticJumpRunChange}
            />
            <DataSource sources={["Open-Meteo", weatherSource]} />
            {jumpRunError ? (
                <p
                    class="jump-run-header-error text-rem-0-75 m-0"
                    role="status"
                >
                    {jumpRunError}
                </p>
            ) : null}
        </div>
    );
}
