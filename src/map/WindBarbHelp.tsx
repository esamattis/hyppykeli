import { WindBarb } from "#app/map/WindBarb.tsx";
import { t } from "#app/i18n/index.ts";

/** Explains the barb symbols with an example of each. Speeds are in m/s. */
export function WindBarbHelp() {
    const examples = [
        { speed: 2.572222, direction: 0, text: t("map.windBarbHalfHelp") },
        { speed: 5.144444, direction: 0, text: t("map.windBarbFullHelp") },
        { speed: 25.72222, direction: 0, text: t("map.windBarbFlagHelp") },
        { speed: 7.716666, direction: 0, text: t("map.windBarbCombinedHelp") },
        { speed: 0, direction: null, text: t("map.windBarbCalmHelp") },
        { speed: null, direction: null, text: t("map.windBarbMissingHelp") },
    ];

    return (
        <>
            <h3>{t("map.windBarbHelpTitle")}</h3>
            <p>{t("map.windBarbDirectionHelp")}</p>
            <p>{t("map.windBarbSpeedHelp")}</p>
            {examples.map((example) => (
                <p class="wind-barb-legend flex items-center gap-2">
                    <WindBarb
                        speed={example.speed}
                        direction={example.direction}
                    />
                    {example.text}
                </p>
            ))}
        </>
    );
}
