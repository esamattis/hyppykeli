import { MapHelp } from "#app/map/MapHelp.tsx";
import { t } from "#app/i18n/index.ts";
import { CheckboxField } from "#app/shared/FormFields.tsx";
import { Help } from "#app/shared/Help.tsx";
import { CardHeading } from "#app/shared/CardHeading.tsx";
import { cn } from "#app/shared/cn.ts";
import { DataSource } from "#app/weather/DataSource.tsx";

export function MapHeading({
    compact,
    automaticJumpRun,
    onAutomaticJumpRunChange,
    weatherSource,
    jumpRunError,
}: {
    /** A slim row for small screens. */
    compact: boolean;
    automaticJumpRun: boolean;
    onAutomaticJumpRunChange: (automatic: boolean) => void;
    /** Source of the ground observation, when there is one. */
    weatherSource: string | null;
    jumpRunError: string;
}) {
    return (
        <CardHeading
            class={cn("flex-wrap items-center", compact && "mb-0 px-3 py-1")}
        >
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
            {!compact && (
                <DataSource
                    class="text-right"
                    sources={["Open-Meteo", weatherSource]}
                />
            )}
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
