import { coordinateDistance } from "#app/shared/coordinates.ts";
import { focusMapAt } from "#app/map/navigation.ts";
import { whenAll } from "#app/shared/values.ts";
import { t } from "#app/i18n/index.ts";
import { DataSource } from "#app/weather/DataSource.tsx";
import { ForecastLocationInfo } from "#app/weather/ForecastLocationInfo.tsx";
import {
    FORECAST_COORDINATES,
    METARS,
    STATION_COORDINATES,
    STATION_NAME,
} from "#app/weather/state.ts";

export function Info() {
    const metar = METARS.value?.[0];

    return (
        <footer
            class="Info w-full max-w-full leading-[1.8] [grid-area:info]"
            id="info"
        >
            {STATION_NAME.value ? (
                <>
                    {t("footer.observationStation")}{" "}
                    <a
                        href="#dropzone-map"
                        onClick={(event: MouseEvent) => {
                            event.preventDefault();
                            focusMapAt(STATION_COORDINATES.value);
                        }}
                    >
                        {STATION_NAME}
                    </a>
                    .{" "}
                </>
            ) : null}
            {whenAll(
                [STATION_COORDINATES.value, FORECAST_COORDINATES.value],
                (station, forecast) => {
                    if (station === forecast) {
                        return null;
                    }

                    const distance = coordinateDistance(station, forecast);
                    const km = (distance / 1000).toFixed(1);

                    return t("footer.stationDistance", km);
                },
            )}{" "}
            <ForecastLocationInfo />
            {metar?.elevation !== undefined ? (
                <>
                    {" "}
                    {t("footer.airfieldElevation")} {metar.elevation.toFixed(0)}
                    M.{" "}
                </>
            ) : null}
            <DataSource plural={true}>
                <a href="https://www.ilmatieteenlaitos.fi/">FMI</a>,{" "}
                <a href="https://flyk.com/">Flyk</a> {t("footer.and")}{" "}
                <a href="https://open-meteo.com/">Open-Meteo</a>.
            </DataSource>
            <div class="disclaimer italic font-bold">
                {t("footer.disclaimer")}
            </div>
            <small>
                {t("footer.logbook")}{" "}
                <a href="https://loki.hyppykeli.fi/">Loki</a>.{" "}
                {t("footer.code")} HYPPYKELI2026
            </small>
        </footer>
    );
}
