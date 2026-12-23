import { cn } from "#app/shared/cn.ts";
import { WindBarb } from "#app/map/WindBarb.tsx";
import { getJumpRunExitHeight } from "#app/map/mapState.ts";
import { DROPZONE_ELEVATION } from "#app/state/query.ts";
import { isNullish } from "#app/shared/values.ts";
import { normalizeDegrees, toDegrees, toRadians } from "#app/shared/angles.ts";
import { t } from "#app/i18n/index.ts";
import { forecastTime } from "#app/weather/providers/openMeteo.ts";
import { ForecastAltitude } from "#app/weather/ForecastAltitude.tsx";
import { WIND_LEVELS } from "#app/weather/windLevels.ts";
import { OM_DATA } from "#app/weather/state.ts";
import type {
    OpenMeteoWeatherData,
    OpenMeteoHourlyData,
} from "#app/weather/providers/openMeteo.ts";
import type { OpenMeteoPressureLevel } from "#app/weather/types.ts";

interface WindReading {
    altitude?: number | null;
    speed: number | null;
    direction: number | null;
}

type AverageWindSpeeds = Record<string, WindReading>;

type OpenMeteoDayData = Record<
    string,
    {
        data: AverageWindSpeeds;
        isCurrentBlock: boolean;
    }
>;

interface WindTableDay {
    title: string;
    tableData: OpenMeteoDayData;
    isToday: boolean;
    isPast?: boolean;
    id?: string;
}

interface WindColumn {
    key: string;
    hour: string;
    data: AverageWindSpeeds;
    isCurrentBlock: boolean;
    columnClass: ColumnClass;
}

interface WindRow {
    level: string;
    pressure: string;
    height: string;
    altitude: number | null | undefined;
}

// Nominal heights identify warning bands; displayed labels use forecast heights.
const PRESSURE_LEVELS = WIND_LEVELS.map(({ level, height }) => ({
    level,
    pressure: `${level} hPa`,
    height: height.toString(),
}));

const TIME_SLOTS = [0, 3, 6, 9, 12, 15, 18, 21];

/** Green, yellow, orange and red. */
const WIND_SPEED_CLASSES = [
    "wind-low bg-wind-low",
    "wind-medium bg-wind-medium",
    "wind-high bg-wind-high",
    "wind-very-high bg-wind-very-high",
];

const CELL = "border border-border px-2 py-1.5 text-center";

const HEADING = cn(CELL, "bg-surface-hover");

/** The altitudes stay visible when the table scrolls sideways. */
const FIRST_COLUMN = "sticky left-0 z-1";

type ColumnClass = "" | "past-column" | "current-column";

const COLUMN_HEADINGS: Record<ColumnClass, string> = {
    "": "",
    "past-column": "text-muted",
    "current-column": "border-x-2 border-t-2 border-x-primary border-t-primary",
};

const COLUMN_CELLS: Record<ColumnClass, string> = {
    "": "",
    "past-column": "opacity-50",
    "current-column":
        "border-x-2 border-x-primary group-last/row:border-b-2 group-last/row:border-b-primary",
};

const ON_CANOPY_HEIGHTS = ["110", "800"];
const FREE_FALL_HEIGHTS = ["1500", "3000", "4200", "5500", "7000"];

/** Upper bounds in m/s for the first three wind speed classes. */
const ON_CANOPY_LIMITS = [8, 11, 13]; // Oranssi 11-12 m/s, punainen 13 m/s ja yli
const FREE_FALL_LIMITS = [8, 13, 18];

/** The hour that starts the three-hour forecast block containing `hour`. */
function getBlockStartHour(hour: number) {
    return Math.floor(hour / 3) * 3;
}

function formatTableData({ hourly, utc_offset_seconds }: OpenMeteoWeatherData) {
    const todayData: OpenMeteoDayData = {};
    const tomorrowData: OpenMeteoDayData = {};

    const blockStartHour = getBlockStartHour(new Date().getHours());
    const firstSlotToday = blockStartHour - 9;

    TIME_SLOTS.forEach((slot) => {
        if (slot >= firstSlotToday) {
            todayData[slot] = getAverageData(
                hourly,
                slot,
                0,
                utc_offset_seconds,
            );
        }

        tomorrowData[slot] = getAverageData(
            hourly,
            slot,
            1,
            utc_offset_seconds,
        );
    });

    return { todayData, tomorrowData };
}

function levelKeys(level: OpenMeteoPressureLevel) {
    const speedKey: `windspeed_${OpenMeteoPressureLevel}hPa` = `windspeed_${level}hPa`;
    const directionKey: `winddirection_${OpenMeteoPressureLevel}hPa` = `winddirection_${level}hPa`;
    const altitudeKey: `geopotential_height_${OpenMeteoPressureLevel}hPa` = `geopotential_height_${level}hPa`;

    return { speedKey, directionKey, altitudeKey };
}

function readHour(
    hourly: OpenMeteoHourlyData,
    level: OpenMeteoPressureLevel,
    index: number,
): WindReading {
    const { speedKey, directionKey, altitudeKey } = levelKeys(level);

    return {
        altitude: hourly[altitudeKey]?.[index] ?? null,
        speed: hourly[speedKey]?.[index] ?? null,
        direction: hourly[directionKey]?.[index] ?? null,
    };
}

function finiteValues(
    values: (number | null)[] | undefined,
    indices: number[],
) {
    return indices.flatMap((index) => {
        const value = values?.[index];
        return typeof value === "number" && Number.isFinite(value)
            ? [value]
            : [];
    });
}

function average(values: number[]) {
    if (!values.length) {
        return null;
    }

    return values.reduce((a, b) => a + b, 0) / values.length;
}

/** Circular mean; null when there are no readings or they cancel out. */
function averageDirection(directions: number[]) {
    const sinSum = directions.reduce(
        (sum, direction) => sum + Math.sin(toRadians(direction)),
        0,
    );

    const cosSum = directions.reduce(
        (sum, direction) => sum + Math.cos(toRadians(direction)),
        0,
    );

    if (!(Math.hypot(sinSum, cosSum) > 1e-10)) {
        return null;
    }

    return normalizeDegrees(toDegrees(Math.atan2(sinSum, cosSum)));
}

function averageHours(
    hourly: OpenMeteoHourlyData,
    level: OpenMeteoPressureLevel,
    indices: number[],
): WindReading {
    const { speedKey, directionKey, altitudeKey } = levelKeys(level);

    return {
        altitude: average(finiteValues(hourly[altitudeKey], indices)),
        speed: average(finiteValues(hourly[speedKey], indices)),
        direction: averageDirection(
            finiteValues(hourly[directionKey], indices),
        ),
    };
}

/**
 * Winds for one three-hour block. The ongoing block shows the current hour
 * instead of an average.
 */
function getAverageData(
    hourly: OpenMeteoHourlyData,
    targetHour: number,
    dayOffset: number,
    offset: number,
) {
    const now = new Date();

    const isCurrentBlock =
        targetHour === getBlockStartHour(now.getHours()) && dayOffset === 0;

    const blockStart = new Date(now);
    blockStart.setDate(now.getDate() + dayOffset);
    blockStart.setHours(targetHour, 0, 0, 0);
    const blockEnd = new Date(blockStart);
    blockEnd.setHours(targetHour + 3);
    const currentTime = new Date(now);
    currentTime.setMinutes(0, 0, 0);

    const blockIndices = hourly.time.flatMap((time, index) => {
        const date = forecastTime(time, offset);
        return date >= blockStart && date < blockEnd ? [index] : [];
    });

    const currentIndex = hourly.time.findIndex(
        (time) =>
            forecastTime(time, offset).getTime() === currentTime.getTime(),
    );

    const result: AverageWindSpeeds = {};

    for (const { level } of WIND_LEVELS) {
        result[level] = isCurrentBlock
            ? readHour(hourly, level, currentIndex)
            : averageHours(hourly, level, blockIndices);
    }

    return { data: result, isCurrentBlock };
}

function getSpeedLimits(height: string) {
    if (ON_CANOPY_HEIGHTS.includes(height)) {
        return ON_CANOPY_LIMITS;
    }

    if (FREE_FALL_HEIGHTS.includes(height)) {
        return FREE_FALL_LIMITS;
    }

    return undefined;
}

const getWindSpeedClass = (speed: number | null, height: string | null) => {
    if (speed === null || height === null) {
        return "";
    }

    const limits = getSpeedLimits(height);
    if (!limits) {
        return "";
    }

    const index = limits.findIndex((limit) => speed < limit);
    return WIND_SPEED_CLASSES[index === -1 ? limits.length : index];
};

function roundToNearestFive(num: number | string) {
    return Math.round(Number(num) / 5) * 5;
}

function roundDirection(direction: number | null | undefined, hourly: boolean) {
    if (isNullish(direction)) {
        return null;
    }

    return hourly
        ? Math.round(direction)
        : roundToNearestFive(direction.toFixed(0));
}

export function WindCell({
    data,
    columnClass,
    height,
    hourly = false,
}: {
    data?: WindReading;
    columnClass: ColumnClass;
    height: string;
    hourly?: boolean;
}) {
    if (!data) {
        return (
            <td class={cn(columnClass, CELL, COLUMN_CELLS[columnClass])}>-</td>
        );
    }

    const { speed, direction } = data;
    const speedInMS = isNullish(speed) ? null : Math.round(speed);
    const roundedDirection = roundDirection(direction, hourly);

    const directionLabel = isNullish(direction)
        ? undefined
        : `${t("weather.direction")}: ${roundedDirection}°`;

    return (
        <td
            class={cn(
                "WindCell wind-cell",
                columnClass,
                CELL,
                COLUMN_CELLS[columnClass],
                getWindSpeedClass(speedInMS, height),
            )}
        >
            {isNullish(speed) && isNullish(direction) ? null : (
                <div
                    class="wind-direction flex items-center justify-center [&>svg]:h-[45px] [&>svg]:w-10"
                    tabindex={isNullish(direction) ? undefined : 0}
                    data-tooltip={directionLabel}
                    aria-label={directionLabel}
                >
                    <WindBarb speed={speed} direction={direction} />
                </div>
            )}
            {isNullish(speed) ? null : (
                <div class="wind-speed text-3xs">{speedInMS} m/s</div>
            )}
        </td>
    );
}

function getColumnClass({
    day,
    hour,
    isCurrentBlock,
    firstUpcomingHour,
}: {
    day: WindTableDay;
    hour: string;
    isCurrentBlock: boolean;
    firstUpcomingHour: number;
}): ColumnClass {
    if (!day.isToday) {
        return day.isPast ? "past-column" : "";
    }

    if (isCurrentBlock) {
        return "current-column";
    }

    return parseInt(hour) < firstUpcomingHour ? "past-column" : "";
}

/** Columns with at least one reading; days without any are left out. */
function getVisibleDays(days: WindTableDay[], firstUpcomingHour: number) {
    return days.flatMap((day, dayIndex) => {
        const columns = Object.entries(day.tableData).flatMap(
            ([hour, { data, isCurrentBlock }]): WindColumn[] => {
                const hasData = Object.values(data).some(
                    ({ speed, direction }) =>
                        !isNullish(speed) || !isNullish(direction),
                );
                if (!hasData) {
                    return [];
                }

                const columnClass = getColumnClass({
                    day,
                    hour,
                    isCurrentBlock,
                    firstUpcomingHour,
                });

                return [
                    {
                        key: `${dayIndex}-${hour}`,
                        hour,
                        data,
                        isCurrentBlock,
                        columnClass,
                    },
                ];
            },
        );

        return columns.length > 0
            ? [{ title: day.title, id: day.id, columns }]
            : [];
    });
}

/** Prefer the current forecast height, else the first one in the table. */
function getRowAltitude(columns: WindColumn[], level: string) {
    const currentAltitude = columns.find((column) => column.isCurrentBlock)
        ?.data[level]?.altitude;

    if (Number.isFinite(currentAltitude)) {
        return currentAltitude;
    }

    return columns
        .map((column) => column.data[level]?.altitude)
        .find((value) => Number.isFinite(value));
}

function formatHour(hour: number) {
    return hour.toString().padStart(2, "0");
}

function getColumnLabel(
    { hour, isCurrentBlock }: WindColumn,
    hourly: boolean,
    currentHour: number,
) {
    if (isCurrentBlock) {
        return `${currentHour}:00`;
    }

    const startHour = parseInt(hour);
    if (hourly) {
        return `${startHour}:00`;
    }

    const endHour = (startHour + 3) % 24;
    return `${formatHour(startHour)}-${formatHour(endHour)}`;
}

function WindTableRow({
    row: { level, pressure, height, altitude },
    columns,
    hourly,
}: {
    row: WindRow;
    columns: WindColumn[];
    hourly: boolean;
}) {
    return (
        <tr class="group/row">
            <th
                scope="row"
                class={cn("pressure-cell font-bold", HEADING, FIRST_COLUMN)}
            >
                {isNullish(altitude) ? (
                    pressure
                ) : (
                    <ForecastAltitude
                        height={altitude}
                        reference={`${pressure} · ${t("cloud.altitudeSeaLevel")}`}
                    />
                )}
            </th>
            {columns.map(({ key, data, columnClass }) => (
                <WindCell
                    key={key}
                    data={data[level]}
                    columnClass={columnClass}
                    height={height}
                    hourly={hourly}
                />
            ))}
        </tr>
    );
}

export function WindTable({
    days,
    hourly = false,
}: {
    days: WindTableDay[];
    hourly?: boolean;
}) {
    const currentHour = new Date().getHours();
    const exitHeight = getJumpRunExitHeight();
    const elevation = DROPZONE_ELEVATION.value;

    const firstUpcomingHour = hourly
        ? currentHour
        : getBlockStartHour(currentHour);
    const visibleDays = getVisibleDays(days, firstUpcomingHour);
    const columns = visibleDays.flatMap((day) => day.columns);

    const rows: WindRow[] = PRESSURE_LEVELS.map(
        ({ level, pressure, height }) => ({
            level,
            pressure,
            height,
            altitude: getRowAltitude(columns, level),
        }),
    );

    const isAboveExit = (altitude: number) => altitude - elevation > exitHeight;

    const levelAboveExit = Math.min(
        ...rows.flatMap(({ altitude }) =>
            !isNullish(altitude) && isAboveExit(altitude) ? [altitude] : [],
        ),
    );

    // The compact table shows only one level above the exit height.
    const visibleRows = rows.filter(({ altitude }) => {
        const tooHigh =
            !isNullish(altitude) &&
            isAboveExit(altitude) &&
            altitude !== levelAboveExit;

        return hourly || !tooHigh;
    });

    return (
        <div
            class="WindTable wind-table-scroll isolate mb-5 max-h-[70vh] overflow-auto"
            tabindex={0}
            aria-label={t("highWinds.title")}
        >
            <table
                class={cn(
                    "wind-table border-collapse whitespace-nowrap",
                    hourly ? "upperwinds-raw" : "upperwinds-compact",
                )}
            >
                <thead class="sticky top-0 z-2">
                    <tr>
                        <th class={cn(HEADING, FIRST_COLUMN, "z-3")} />
                        {visibleDays.map((day) => (
                            <th
                                id={day.id}
                                class={cn(
                                    "wind-table-title font-bold",
                                    HEADING,
                                )}
                                scope="colgroup"
                                colspan={day.columns.length}
                            >
                                {day.title}
                            </th>
                        ))}
                    </tr>
                    <tr>
                        <th
                            scope="col"
                            class={cn(HEADING, FIRST_COLUMN, "z-3")}
                        >
                            m
                        </th>
                        {columns.map((column) => (
                            <th
                                key={column.key}
                                scope="col"
                                class={cn(
                                    "time-header min-w-20",
                                    column.columnClass,
                                    HEADING,
                                    COLUMN_HEADINGS[column.columnClass],
                                )}
                            >
                                {getColumnLabel(column, hourly, currentHour)}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {visibleRows.map((row) => (
                        <WindTableRow
                            key={row.pressure}
                            row={row}
                            columns={columns}
                            hourly={hourly}
                        />
                    ))}
                </tbody>
            </table>
        </div>
    );
}

export function OpenMeteoTool() {
    const data = OM_DATA.value ? formatTableData(OM_DATA.value) : null;

    if (!data) {
        return <div>Loading...</div>;
    }

    return (
        <WindTable
            days={[
                {
                    title: t("common.today"),
                    tableData: data.todayData,
                    isToday: true,
                },
                {
                    title: t("common.tomorrow"),
                    tableData: data.tomorrowData,
                    isToday: false,
                    id: "high-winds-tomorrow",
                },
            ]}
        />
    );
}

/** The last three forecast hours before the current one stay visible. */
function getRecentPastIndices(
    { hourly, utc_offset_seconds }: OpenMeteoWeatherData,
    currentHourStart: Date,
) {
    const pastHours = hourly.time
        .map((time, index) => ({
            time: forecastTime(time, utc_offset_seconds).getTime(),
            index,
        }))
        .filter(({ time }) => time < currentHourStart.getTime());

    const newestFirst = pastHours.sort((a, b) => b.time - a.time);

    return new Set(newestFirst.slice(0, 3).map(({ index }) => index));
}

function getHourlyWinds(hourly: OpenMeteoHourlyData, index: number) {
    const winds: AverageWindSpeeds = {};

    for (const { level } of WIND_LEVELS) {
        winds[level] = readHour(hourly, level, index);
    }

    return winds;
}

function createDay(date: Date, today: Date): WindTableDay {
    const tomorrow = new Date(today);
    tomorrow.setDate(today.getDate() + 1);
    const todayStart = new Date(today);
    todayStart.setHours(0, 0, 0, 0);

    const dateKey = date.toDateString();
    const isToday = dateKey === today.toDateString();
    const isTomorrow = dateKey === tomorrow.toDateString();

    let title = date.toLocaleDateString("fi-FI");
    if (isToday) {
        title = t("common.today");
    } else if (isTomorrow) {
        title = t("common.tomorrow");
    }

    return {
        title,
        tableData: {},
        isToday,
        isPast: date < todayStart,
        id: isTomorrow ? "high-winds-tomorrow" : undefined,
    };
}

/** Group the recent and the next 48 forecast hours by calendar day. */
function getHourlyDays(data: OpenMeteoWeatherData) {
    const today = new Date();
    const currentHourStart = new Date(today);
    currentHourStart.setMinutes(0, 0, 0);

    const forecastEnd = new Date(
        currentHourStart.getTime() + 48 * 60 * 60 * 1000,
    );

    const pastIndices = getRecentPastIndices(data, currentHourStart);
    const days = new Map<string, WindTableDay>();

    data.hourly.time.forEach((time, index) => {
        const date = forecastTime(time, data.utc_offset_seconds);
        if (date >= forecastEnd) {
            return;
        }

        if (date < currentHourStart && !pastIndices.has(index)) {
            return;
        }

        const dateKey = date.toDateString();
        let day = days.get(dateKey);
        if (!day) {
            day = createDay(date, today);
            days.set(dateKey, day);
        }

        day.tableData[date.getHours()] = {
            data: getHourlyWinds(data.hourly, index),
            isCurrentBlock: day.isToday && date.getHours() === today.getHours(),
        };
    });

    return [...days.values()];
}

export function OpenMeteoRaw() {
    const data = OM_DATA.value;

    if (!data) {
        return <div>Loading...</div>;
    }

    return <WindTable days={getHourlyDays(data)} hourly={true} />;
}
