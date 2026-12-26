import { cn } from "#app/shared/cn.ts";
import { CardHeading } from "#app/shared/CardHeading.tsx";
import { PANEL } from "#app/shared/panel.ts";
import { Button } from "#app/shared/Button.tsx";
import { ErrorBoundary } from "#app/shared/ErrorBoundary.tsx";
import { Help } from "#app/shared/Help.tsx";
import { t } from "#app/i18n/index.ts";
import { DataSource } from "#app/weather/DataSource.tsx";
import { OpenMeteoRaw, OpenMeteoTool } from "#app/weather/UpperWindTable.tsx";
import { viewClass } from "#app/state/mobileView.ts";
import { useState } from "preact/hooks";

export function HighWinds() {
    const [showDetails, setShowDetails] = useState(false);

    return (
        <div
            id="high-winds-today"
            class={cn(
                "[grid-area:high-winds-today]",
                PANEL,
                viewClass("winds"),
            )}
        >
            <CardHeading>
                <h2 class="h2-with-icon m-0 flex items-center">
                    {t("highWinds.title")}
                    <Help>
                        <p>{t("highWinds.helpForecast")}</p>
                        <p>{t("highWinds.helpLevels")}</p>
                        <p>{t("highWinds.helpPeriods")}</p>
                    </Help>
                </h2>
                <DataSource class="text-right" sources={["Open-Meteo"]} />
            </CardHeading>
            <p>
                <Button
                    type="button"
                    onClick={() => setShowDetails(!showDetails)}
                >
                    {showDetails
                        ? t("highWinds.showSummary")
                        : t("highWinds.showDetails")}
                </Button>
            </p>
            <div
                id={showDetails ? "high-winds-details" : undefined}
                class="high-winds-days min-w-0"
            >
                <ErrorBoundary>
                    {showDetails ? <OpenMeteoRaw /> : <OpenMeteoTool />}
                </ErrorBoundary>
            </div>
        </div>
    );
}
