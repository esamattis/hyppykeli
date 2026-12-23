import { MapHelp } from "#app/map/MapHelp.tsx";
import { t } from "#app/i18n/index.ts";
import { CheckboxField } from "#app/shared/FormFields.tsx";
import { Help } from "#app/shared/Help.tsx";
import { CardHeading } from "#app/shared/CardHeading.tsx";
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
        <CardHeading class="flex-wrap items-center">
            <h2 class="m-0">
                {t("map.title")}
                <Help id="map-wind-help" wide={true}>
                    <MapHelp />
                </Help>
            </h2>
            <CheckboxField
                class="automatic-jump-run text-xs"
                label={t("map.automaticUpdate")}
                checked={automaticJumpRun}
                onCheckedChange={onAutomaticJumpRunChange}
            />
            <DataSource
                class="text-right"
                sources={["Open-Meteo", weatherSource]}
            />
            {jumpRunError ? (
                <p
                    class="jump-run-header-error m-0 basis-full text-xs text-danger"
                    role="status"
                >
                    {jumpRunError}
                </p>
            ) : null}
        </CardHeading>
    );
}
