import { FieldHelp } from "#app/shared/FormFields.tsx";
import { t } from "#app/i18n/index.ts";

export function FreefallHelp({
    field,
}: {
    field: "openingHeight" | "freefallSpeed";
}) {
    const title = t(`settings.${field}`);
    return (
        <FieldHelp title={title} wide={true}>
            {field === "openingHeight" ? (
                <>
                    <p>{t("settings.openingRange")}</p>
                    <p>{t("settings.altitudeReferenceHelp")}</p>
                </>
            ) : (
                <p>{t("settings.freefallSpeedHelp")}</p>
            )}
            <p>{t("settings.nextJumperHelp")}</p>
        </FieldHelp>
    );
}
