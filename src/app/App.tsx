import { cn } from "#app/shared/cn.ts";
import { CardHeading } from "#app/shared/CardHeading.tsx";
import { PANEL } from "#app/shared/panel.ts";
import { freshness } from "#app/weather/freshness.ts";
import { Button } from "#app/shared/Button.tsx";
import { AuthorCredit } from "#app/shared/AuthorCredit.tsx";
import { ManualBanner } from "#app/manual/ManualMode.tsx";
import { LazyDropzoneMap } from "#app/map/LazyDropzoneMap.tsx";
import { formatDate, humanDayText } from "#app/shared/dates.ts";
import { t } from "#app/i18n/index.ts";
import { CloudSummary } from "#app/weather/CloudSummary.tsx";
import { Compass } from "#app/weather/Compass.tsx";
import { DataSource } from "#app/weather/DataSource.tsx";
import { ForecastLocationInfo } from "#app/weather/ForecastLocationInfo.tsx";
import { Graph } from "#app/weather/Graph.tsx";
import { HighWinds } from "#app/weather/HighWinds.tsx";
import {
    DataTable,
    ForecastRows,
    ForecastTHead,
    ObservationRows,
    ObservationTHead,
    TableDialog,
} from "#app/weather/WeatherTables.tsx";
import { WindSummary } from "#app/weather/WindSummary.tsx";
import {
    ERRORS,
    FORECASTS,
    OBSERVATIONS,
    STALE_FORECASTS,
    WIND_SOURCE,
} from "#app/weather/state.ts";
import { BottomBar } from "#app/app/BottomBar.tsx";
import { IS_MOBILE, MOBILE_VIEW, viewClass } from "#app/state/mobileView.ts";
import { FloatingMenuButton, SideMenu } from "#app/app/SideMenu.tsx";
import { DisplayControls } from "#app/app/DisplayControls.tsx";
import { Title } from "#app/app/Title.tsx";
import { useRef, useState } from "preact/hooks";
import { updateWeatherData } from "#app/weather/refresh.ts";
import { Tooltips } from "#app/shared/Tooltips.tsx";
import type { ManualModeHandle } from "#app/manual/ManualMode.tsx";

function ErrorList({
    errors,
    retrying,
    onRetry,
}: {
    errors: string[];
    retrying: boolean;
    onRetry: () => void;
}) {
    return (
        <div
            id="errors"
            class="errors absolute inset-x-0 -top-4 z-1 overflow-x-auto overflow-y-hidden rounded-b-sm bg-danger px-2 py-0.5 text-xs leading-[1.3] whitespace-nowrap text-on-primary max-[550px]:-top-3"
        >
            <Button
                type="button"
                class="me-2 border-current bg-transparent px-1 py-0.5 leading-[inherit] text-inherit hover:bg-transparent"
                disabled={retrying}
                onClick={onRetry}
            >
                {t("common.retry")}
            </Button>
            {errors.map((error) => (
                <p
                    class="m-0 inline not-first-of-type:before:content-['_·_']"
                    role="alert"
                >
                    {error}
                </p>
            ))}
        </div>
    );
}

// The table dialogs are plain functions, not components, so that their dates
// are refreshed whenever App renders.
function observationsTable() {
    return (
        <TableDialog id="observations-table" title={t("weather.observations")}>
            <div class="observations">
                <p class="date">{formatDate(new Date())}</p>
                <div class="side-scroll relative w-full overflow-x-auto overflow-y-hidden whitespace-nowrap">
                    <DataTable
                        data={OBSERVATIONS}
                        thead={<ObservationTHead />}
                        Rows={ObservationRows}
                    />
                </div>
            </div>
        </TableDialog>
    );
}

function forecastsTable() {
    return (
        <TableDialog id="forecasts-table" title={t("weather.forecast")}>
            <div class={freshness(STALE_FORECASTS.value)}>
                <p class="date">
                    {formatDate(new Date())} {humanDayText(new Date())}
                </p>
                <p>
                    <ForecastLocationInfo />
                </p>
                <div class="side-scroll relative w-full overflow-x-auto overflow-y-hidden whitespace-nowrap">
                    <DataTable
                        data={FORECASTS}
                        thead={<ForecastTHead />}
                        Rows={ForecastRows}
                    />
                </div>
            </div>
        </TableDialog>
    );
}

export function App() {
    const [retrying, setRetrying] = useState(false);
    const manualEditorRef = useRef<ManualModeHandle>(null);

    // The map covers the page, so what is under it must not take the focus.
    const pageCovered = IS_MOBILE.value && MOBILE_VIEW.value === "jump-run";

    async function retryErrors() {
        setRetrying(true);
        try {
            await updateWeatherData(true);
        } finally {
            setRetrying(false);
        }
    }

    return (
        <>
            {pageCovered ? null : (
                <>
                    <AuthorCredit />
                    <ManualBanner
                        onEdit={() => manualEditorRef.current?.open()}
                    />
                </>
            )}
            <div class="App content weather-areas relative m-4 mb-25 flex flex-col gap-4 desktop:grid pt-5 [--panel-padding:--spacing(4)] max-[550px]:m-3 max-[550px]:mb-25 max-[550px]:gap-3 max-[550px]:[--panel-padding:--spacing(3)]">
                {ERRORS.value.length > 0 && !pageCovered ? (
                    <ErrorList
                        errors={ERRORS.value}
                        retrying={retrying}
                        onRetry={retryErrors}
                    />
                ) : null}
                <header
                    class={cn(
                        "page-header flex min-w-0 items-start gap-3 [grid-area:title]",
                        pageCovered && "hidden",
                    )}
                >
                    <Title />
                    {IS_MOBILE.value ? null : (
                        <DisplayControls class="header-controls gap-3" />
                    )}
                </header>
                <div
                    class={cn(
                        "clouds [grid-area:clouds]",
                        PANEL,
                        viewClass("clouds"),
                    )}
                    id="clouds"
                >
                    <CloudSummary />
                </div>
                <div
                    id="winds"
                    class={cn(
                        "flex flex-col [grid-area:winds]",
                        PANEL,
                        viewClass("winds"),
                    )}
                >
                    <CardHeading>
                        <h2 class="h2-with-icon m-0 flex min-h-9 items-center justify-between">
                            {t("weather.winds")}
                        </h2>
                        <DataSource
                            class="text-right"
                            sources={[WIND_SOURCE.value]}
                        />
                    </CardHeading>
                    <WindSummary />
                    <Compass floating={false} />
                </div>
                <LazyDropzoneMap /> <Compass floating={true} />
                <Graph
                    observationsTable={observationsTable()}
                    forecastsTable={forecastsTable()}
                />
                <HighWinds />
            </div>
            <SideMenu manualEditorRef={manualEditorRef} />
            {IS_MOBILE.value ? <BottomBar /> : <FloatingMenuButton />}
            <Tooltips />
        </>
    );
}
