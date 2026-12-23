import { DropzoneField } from "#app/landing/DropzoneField.tsx";
import { FormSection } from "#app/landing/FormSection.tsx";
import { t } from "#app/i18n/index.ts";
import type { NearbyStations } from "#app/landing/api.ts";
import type { DropzoneForm } from "#app/landing/useDropzoneFields.ts";
import type { StationSource } from "#app/landing/useNearbyStations.ts";

const SOURCE_OPTIONS = [
    { source: "fmi", title: "FMI" },
    { source: "fintraffic", title: "Fintraffic" },
] as const;

function StationSourceOptions({
    selected,
    onSelect,
}: {
    selected: StationSource;
    onSelect: (source: StationSource) => void;
}) {
    return (
        <div class="mb-4">
            <div class="field grid min-w-0 gap-2">
                <span id="station-source-label" class="font-semibold">
                    {t("landing.stationSource")}
                </span>
                <div
                    class="station-options flex flex-wrap gap-2"
                    role="radiogroup"
                    aria-labelledby="station-source-label"
                >
                    {SOURCE_OPTIONS.map(({ source, title }) => (
                        <label class="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-sm font-semibold has-checked:border-primary has-checked:bg-surface-hover has-checked:text-primary">
                            <input
                                type="radio"
                                name="station-source"
                                value={source}
                                checked={selected === source}
                                onChange={() => onSelect(source)}
                            />
                            {title}
                        </label>
                    ))}
                </div>
            </div>
        </div>
    );
}

function StationSummary({
    station,
}: {
    station: NonNullable<NearbyStations[StationSource]>;
}) {
    const km = (station.distance / 1000).toFixed(1);

    return (
        <div
            class="desc station-summary mt-1.5 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-l-3 border-border border-l-primary bg-surface px-3 py-2 text-sm leading-normal text-text"
            aria-live="polite"
        >
            <strong class="font-semibold">{station.name}</strong>
            <span class="station-distance rounded-[4px] bg-surface-hover px-2 py-1 text-xs font-semibold whitespace-nowrap text-primary">{`${km} km`}</span>
        </div>
    );
}

/** The id field of one station source. Hidden fields stay in the form. */
function StationFields({
    form,
    name,
    hidden,
    label,
    inputLabel,
    station,
    helpText,
    helpUrl,
}: {
    form: DropzoneForm;
    name: "fmisid" | "roadsid";
    hidden: boolean;
    label: string;
    inputLabel: string;
    station: NearbyStations[StationSource];
    helpText: string;
    helpUrl: string;
}) {
    return (
        <div class="station-fields" hidden={hidden}>
            <DropzoneField
                form={form}
                name={name}
                label={`${label} (${t("landing.optional")})`}
                inputLabel={inputLabel}
                placeholder="123445"
                help={
                    <>
                        {helpText} <a href={helpUrl}>{t("landing.here")}</a>
                    </>
                }
            >
                {station && <StationSummary station={station} />}
            </DropzoneField>
        </div>
    );
}

export function WeatherSection({
    form,
    stations,
    stationSource,
    onStationSourceChange,
}: {
    form: DropzoneForm;
    stations: NearbyStations;
    stationSource: StationSource;
    onStationSourceChange: (source: StationSource) => void;
}) {
    return (
        <FormSection id="weatherGroup" title={t("landing.weatherGroup")}>
            <StationSourceOptions
                selected={stationSource}
                onSelect={onStationSourceChange}
            />
            <div class="fields-grid grid grid-cols-1 items-start gap-5 min-[700px]:grid-cols-2">
                <div>
                    <StationFields
                        form={form}
                        name="fmisid"
                        hidden={stationSource !== "fmi"}
                        label="FMISID"
                        inputLabel="FMISID"
                        station={stations.fmi}
                        helpText={t("landing.fmiHelp")}
                        helpUrl="https://www.ilmatieteenlaitos.fi/havaintoasemat"
                    />
                    <StationFields
                        form={form}
                        name="roadsid"
                        hidden={stationSource !== "fintraffic"}
                        label={t("landing.roadStation")}
                        inputLabel={t("landing.roadStation")}
                        station={stations.fintraffic}
                        helpText={t("landing.roadHelp")}
                        helpUrl="https://tie.digitraffic.fi/api/weather/v1/stations"
                    />
                </div>
                <div>
                    <DropzoneField
                        form={form}
                        name="icaocode"
                        label={`ICAO (${t("landing.optional")})`}
                        inputLabel="ICAO"
                        placeholder="EFXY"
                        help={t("landing.icaoHelp")}
                    />
                </div>
            </div>
        </FormSection>
    );
}
