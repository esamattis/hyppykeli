import "./App.css";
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
import { Info } from "#app/app/Info.tsx";
import { FloatingMenuButton, SideMenu } from "#app/app/SideMenu.tsx";
import { ThemeToggle } from "#app/app/ThemeToggle.tsx";
import { WakeLockToggle } from "#app/app/WakeLockToggle.tsx";
import { FullscreenToggle } from "#app/app/FullscreenToggle.tsx";
import { Title } from "#app/app/Title.tsx";
import { useRef, useState } from "preact/hooks";
import { updateWeatherData } from "#app/weather/refresh.ts";
import { Tooltips } from "#app/shared/Tooltips.tsx";
import type { ManualModeHandle } from "#app/manual/ManualMode.tsx";

export function App() {
    const [retrying, setRetrying] = useState(false);
    async function retryErrors() {
        setRetrying(true);
        try {
            await updateWeatherData(true);
        } finally {
            setRetrying(false);
        }
    }
    const manualEditorRef = useRef<ManualModeHandle>(null);

    return (
        <>
            <AuthorCredit />
            <ManualBanner onEdit={() => manualEditorRef.current?.open()} />
            <div class="App content grid">
                {ERRORS.value.length > 0 ? (
                    <div id="errors" class="errors text-rem-0-7">
                        <Button
                            type="button"
                            class="px-1 py-0.5 me-2 text-inherit"
                            disabled={retrying}
                            onClick={retryErrors}
                        >
                            {t("common.retry")}
                        </Button>
                        {ERRORS.value.map((error) => {
                            return <p role="alert">{error}</p>;
                        })}
                    </div>
                ) : null}
                <header class="page-header">
                    <Title />
                    <span class="header-controls">
                        <ThemeToggle />
                        <WakeLockToggle />
                        <FullscreenToggle />
                    </span>
                </header>
                <div class="clouds p-panel" id="clouds">
                    <CloudSummary />
                </div>
                <div id="winds" class="p-panel">
                    <div class="card-heading">
                        <h2 class="h2-with-icon">{t("weather.winds")}</h2>
                        <DataSource sources={[WIND_SOURCE.value]} />
                    </div>
                    <WindSummary />
                    <Compass floating={false} />
                </div>
                <LazyDropzoneMap /> <Compass floating={true} />
                <Graph
                    observationsTable={
                        <TableDialog
                            id="observations-table"
                            title={t("weather.observations")}
                        >
                            <div class="observations">
                                <p class="date">{formatDate(new Date())}</p>
                                <div class="side-scroll">
                                    <DataTable
                                        data={OBSERVATIONS}
                                        thead={<ObservationTHead />}
                                        Rows={ObservationRows}
                                    />
                                </div>
                            </div>
                        </TableDialog>
                    }
                    forecastsTable={
                        <TableDialog
                            id="forecasts-table"
                            title={t("weather.forecast")}
                        >
                            <div
                                class={
                                    STALE_FORECASTS.value ? "stale" : "fresh"
                                }
                            >
                                <p class="date">
                                    {formatDate(new Date())}{" "}
                                    {humanDayText(new Date())}
                                </p>
                                <p>
                                    <ForecastLocationInfo />
                                </p>
                                <div class="side-scroll">
                                    <DataTable
                                        data={FORECASTS}
                                        thead={<ForecastTHead />}
                                        Rows={ForecastRows}
                                    />
                                </div>
                            </div>
                        </TableDialog>
                    }
                />
                <HighWinds />
                <Info />
            </div>
            <SideMenu manualEditorRef={manualEditorRef} />
            <FloatingMenuButton />
            <Tooltips />
        </>
    );
}
