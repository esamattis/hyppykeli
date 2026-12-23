import { t } from "#app/i18n/index.ts";
import {
    FORECAST_COORDINATES,
    FORECAST_LOCATION_NAME,
    STATION_COORDINATES,
} from "#app/weather/state.ts";

export function ForecastLocationInfo() {
    return (
        <>
            {t("forecast.location")}{" "}
            <a
                href={`https://www.google.fi/maps/place/${FORECAST_COORDINATES.value || STATION_COORDINATES.value}`}
            >
                {FORECAST_LOCATION_NAME.value}
            </a>
            .{" "}
        </>
    );
}
