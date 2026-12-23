import "./CreateDropzoneForm.css";
import { Button } from "#app/shared/Button.tsx";
import {
    DEFAULT_WINGSUIT_GLIDE_RATIO,
    DEFAULT_WINGSUIT_DESCENT_RATE_MPS,
} from "#app/map/wingsuit.ts";
import { writeMapQuery } from "#app/map/mapQuery.ts";
import {
    DEFAULT_CANOPY_DESCENT_RATE_MPS,
    DEFAULT_CANOPY_GLIDE_RATIO,
} from "#app/map/canopy.ts";
import {
    fetchElevation,
    fetchLocationName,
    findNearbyStations,
} from "#app/landing/api.ts";
import { parseCoordinates } from "#app/shared/coordinates.ts";
import { ClearableInput, FormField } from "#app/shared/FormFields.tsx";
import { t } from "#app/i18n/index.ts";
import { useEffect, useRef, useState } from "preact/hooks";
import type {
    LandingCoordinateSelection,
    NearbyStations,
} from "#app/landing/api.ts";
import type { JSX } from "preact";

export function CreateDropzoneForm({
    coordinates,
}: {
    coordinates: LandingCoordinateSelection | null;
}) {
    const [stations, setStations] = useState({
        fmi: null,
        fintraffic: null,
    } as NearbyStations);
    const [stationSource, setStationSource] = useState("fmi");
    const [fields, setFields] = useState({
        name: "",
        fmisid: "",
        roadsid: "",
        icaocode: "",
        lat: "",
        lon: "",
        elevation: "",
        default_jump_run_direction: "",
        default_jump_group_count: "",
        exitHeight: "",
    });
    function updateField(event: JSX.TargetedEvent<HTMLInputElement>) {
        const { name, value } = event.currentTarget;
        if (name === "name") suggestedNameRef.current = "";
        if (name === "elevation") suggestedElevationRef.current = "";
        setFields((fields) => ({ ...fields, [name]: value }));
    }

    function clearField(name: string) {
        setFields((fields) => ({ ...fields, [name]: "" }));
    }

    function pasteCoordinates(
        event: JSX.TargetedClipboardEvent<HTMLInputElement>,
    ) {
        const text = event.clipboardData?.getData("text");
        if (!text?.includes(",")) {
            return;
        }
        event.preventDefault();
        const [lat, lon] = text.split(",");
        setFields((fields) => ({
            ...fields,
            lat: lat?.trim() ?? "",
            lon: lon?.trim() ?? "",
        }));
    }

    const formRef = useRef<HTMLFormElement>(null);
    const suggestedNameRef = useRef("");
    const suggestedElevationRef = useRef("");
    useEffect(() => {
        if (!coordinates) return;
        setFields((fields) => ({ ...fields, ...coordinates }));
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        formRef.current?.querySelector("input")?.focus({ preventScroll: true });
        const controller = new AbortController();
        fetchLocationName(coordinates, controller.signal)
            .then((name) => {
                if (controller.signal.aborted || !name) return;
                setFields((fields) => {
                    if (fields.name && fields.name !== suggestedNameRef.current)
                        return fields;
                    suggestedNameRef.current = name;
                    return { ...fields, name };
                });
            })
            .catch(() => {
                // The selected coordinates remain usable when name lookup fails.
            });
        fetchElevation(coordinates, controller.signal)
            .then((elevation) => {
                if (controller.signal.aborted || !elevation) return;
                setFields((fields) => {
                    if (
                        fields.elevation &&
                        fields.elevation !== suggestedElevationRef.current
                    )
                        return fields;
                    suggestedElevationRef.current = elevation;
                    return { ...fields, elevation };
                });
            })
            .catch(() => {
                // Elevation can still be entered manually if lookup fails.
            });
        return () => controller.abort();
    }, [coordinates]);

    useEffect(() => {
        const position = parseCoordinates(fields.lat, fields.lon);
        setStations({ fmi: null, fintraffic: null });
        if (!position) return;
        const controller = new AbortController();
        setFields((fields) => ({ ...fields, fmisid: "", roadsid: "" }));
        findNearbyStations([position.lat, position.lng]).then((stations) => {
            if (controller.signal.aborted) return;
            setStations(stations);
            setFields((fields) => ({
                ...fields,
                fmisid: stations.fmi?.id ?? "",
                roadsid: stations.fintraffic?.id ?? "",
            }));
            setStationSource(
                stations.fintraffic &&
                    (!stations.fmi ||
                        stations.fintraffic.distance < stations.fmi.distance)
                    ? "fintraffic"
                    : "fmi",
            );
        });
        return () => controller.abort();
    }, [fields.lat, fields.lon]);

    function submitForm(event: JSX.TargetedSubmitEvent<HTMLFormElement>) {
        const inputs = event.currentTarget.querySelectorAll(
            "input[name]",
        ) as NodeListOf<HTMLInputElement>;
        for (const input of inputs) {
            if (
                input.type === "radio" ||
                input.name === "exitHeight" ||
                input.value.trim() === "" ||
                (input.name === "fmisid" && stationSource !== "fmi") ||
                (input.name === "roadsid" && stationSource !== "fintraffic")
            )
                input.disabled = true;
        }
    }

    return (
        <>
            <h2 class="mt-8">{t("landing.create")}</h2>
            <form
                class="CreateDropzoneForm"
                id="create-dropzone"
                ref={formRef}
                action="/dz/"
                onSubmit={submitForm}
            >
                <p class="mt-0">{t("landing.onlyNameRequired")}</p>
                <fieldset class="p-0 my-4 mx-0">
                    <section
                        class="form-section p-5 mb-4"
                        aria-labelledby="locationGroup-heading"
                    >
                        <h3
                            id="locationGroup-heading"
                            class="section-heading text-rem-1 font-semibold mt-0 mb-4"
                        >
                            {t("landing.locationGroup")}
                        </h3>
                        <FormField
                            id="name"
                            label={t("landing.name")}
                            layout="plain"
                            class="field"
                            labelClassName="font-semibold"
                        >
                            <ClearableInput
                                name="name"
                                required={true}
                                placeholder="My DZ"
                                value={fields.name}
                                label="nimi"
                                onInput={updateField}
                                onClear={() => clearField("name")}
                            />
                        </FormField>
                        <div class="fields-grid coordinates-grid mt-4">
                            <div>
                                <FormField
                                    id="lat"
                                    label={t("landing.latitude")}
                                    layout="plain"
                                    class="field"
                                    labelClassName="font-semibold"
                                >
                                    <ClearableInput
                                        name="lat"
                                        placeholder="60.1234"
                                        value={fields.lat}
                                        label="leveysaste"
                                        onInput={updateField}
                                        onPaste={pasteCoordinates}
                                        onClear={() => clearField("lat")}
                                    />
                                </FormField>
                            </div>
                            <div>
                                <FormField
                                    id="lon"
                                    label={t("landing.longitude")}
                                    layout="plain"
                                    class="field"
                                    labelClassName="font-semibold"
                                >
                                    <ClearableInput
                                        name="lon"
                                        placeholder="24.1234"
                                        value={fields.lon}
                                        label="pituusaste"
                                        onInput={updateField}
                                        onClear={() => clearField("lon")}
                                    />
                                </FormField>
                                <div class="desc text-rem-0-8">
                                    {t("landing.decimal")}
                                </div>
                            </div>
                            <div>
                                <FormField
                                    id="elevation"
                                    label={t("settings.elevation")}
                                    layout="plain"
                                    class="field"
                                    labelClassName="font-semibold"
                                >
                                    <ClearableInput
                                        name="elevation"
                                        placeholder="0"
                                        value={fields.elevation}
                                        step="any"
                                        label={t("settings.elevation")}
                                        type="number"
                                        min={0}
                                        max={4200}
                                        onInput={updateField}
                                        onClear={() => clearField("elevation")}
                                    />
                                </FormField>
                                <div class="desc text-rem-0-8">
                                    {t("settings.elevationHelp")}
                                </div>
                            </div>
                        </div>
                    </section>
                    <section
                        class="form-section p-5 mb-4"
                        aria-labelledby="weatherGroup-heading"
                    >
                        <h3
                            id="weatherGroup-heading"
                            class="section-heading text-rem-1 font-semibold mt-0 mb-4"
                        >
                            {t("landing.weatherGroup")}
                        </h3>
                        <div class="mb-4">
                            <div class="field">
                                <span
                                    id="station-source-label"
                                    class="font-semibold"
                                >
                                    {t("landing.stationSource")}
                                </span>
                                <div
                                    class="station-options"
                                    role="radiogroup"
                                    aria-labelledby="station-source-label"
                                >
                                    <label class="font-semibold text-rem-0-9 px-3 py-2">
                                        <input
                                            type="radio"
                                            name="station-source"
                                            value="fmi"
                                            checked={stationSource === "fmi"}
                                            onChange={() =>
                                                setStationSource("fmi")
                                            }
                                        />
                                        FMI
                                    </label>
                                    <label class="font-semibold text-rem-0-9 px-3 py-2">
                                        <input
                                            type="radio"
                                            name="station-source"
                                            value="fintraffic"
                                            checked={
                                                stationSource === "fintraffic"
                                            }
                                            onChange={() =>
                                                setStationSource("fintraffic")
                                            }
                                        />
                                        Fintraffic
                                    </label>
                                </div>
                            </div>
                        </div>
                        <div class="fields-grid">
                            <div>
                                <div
                                    class="station-fields"
                                    hidden={stationSource !== "fmi"}
                                >
                                    <FormField
                                        id="fmisid"
                                        label={`FMISID (${t("landing.optional")})`}
                                        layout="plain"
                                        class="field"
                                        labelClassName="font-semibold"
                                    >
                                        <ClearableInput
                                            name="fmisid"
                                            placeholder="123445"
                                            value={fields.fmisid}
                                            label="FMISID"
                                            onInput={updateField}
                                            onClear={() => clearField("fmisid")}
                                        />
                                    </FormField>
                                    {stations.fmi && (
                                        <div
                                            class="desc station-summary text-rem-0-9 px-3 py-2"
                                            aria-live="polite"
                                        >
                                            <strong class="font-semibold">
                                                {stations.fmi.name}
                                            </strong>
                                            <span class="station-distance font-semibold text-rem-0-8 px-2 py-1">{`${(stations.fmi.distance / 1000).toFixed(1)} km`}</span>
                                        </div>
                                    )}
                                    <div class="desc text-rem-0-8">
                                        {t("landing.fmiHelp")}{" "}
                                        <a href="https://www.ilmatieteenlaitos.fi/havaintoasemat">
                                            {t("landing.here")}
                                        </a>
                                    </div>
                                </div>
                                <div
                                    class="station-fields"
                                    hidden={stationSource !== "fintraffic"}
                                >
                                    <FormField
                                        id="roadsid"
                                        label={`${t("landing.roadStation")} (${t("landing.optional")})`}
                                        layout="plain"
                                        class="field"
                                        labelClassName="font-semibold"
                                    >
                                        <ClearableInput
                                            name="roadsid"
                                            placeholder="123445"
                                            value={fields.roadsid}
                                            label={t("landing.roadStation")}
                                            onInput={updateField}
                                            onClear={() =>
                                                clearField("roadsid")
                                            }
                                        />
                                    </FormField>
                                    {stations.fintraffic && (
                                        <div
                                            class="desc station-summary text-rem-0-9 px-3 py-2"
                                            aria-live="polite"
                                        >
                                            <strong class="font-semibold">
                                                {stations.fintraffic.name}
                                            </strong>
                                            <span class="station-distance font-semibold text-rem-0-8 px-2 py-1">{`${(stations.fintraffic.distance / 1000).toFixed(1)} km`}</span>
                                        </div>
                                    )}
                                    <div class="desc text-rem-0-8">
                                        {t("landing.roadHelp")}{" "}
                                        <a href="https://tie.digitraffic.fi/api/weather/v1/stations">
                                            {t("landing.here")}
                                        </a>
                                    </div>
                                </div>
                            </div>
                            <div>
                                <FormField
                                    id="icaocode"
                                    label={`ICAO (${t("landing.optional")})`}
                                    layout="plain"
                                    class="field"
                                    labelClassName="font-semibold"
                                >
                                    <ClearableInput
                                        name="icaocode"
                                        placeholder="EFXY"
                                        value={fields.icaocode}
                                        label="ICAO"
                                        onInput={updateField}
                                        onClear={() => clearField("icaocode")}
                                    />
                                </FormField>
                                <div class="desc text-rem-0-8">
                                    {t("landing.icaoHelp")}
                                </div>
                            </div>
                        </div>
                    </section>
                    <section
                        class="form-section p-5 mb-4"
                        aria-labelledby="jumpRunGroup-heading"
                    >
                        <h3
                            id="jumpRunGroup-heading"
                            class="section-heading text-rem-1 font-semibold mt-0 mb-4"
                        >
                            {t("landing.jumpRunGroup")}
                        </h3>
                        <div class="fields-grid coordinates-grid">
                            <div>
                                <FormField
                                    id="default_jump_run_direction"
                                    label={t("landing.defaultJumpRunDirection")}
                                    layout="plain"
                                    class="field"
                                    labelClassName="font-semibold"
                                >
                                    <ClearableInput
                                        name="default_jump_run_direction"
                                        placeholder="180"
                                        value={
                                            fields.default_jump_run_direction
                                        }
                                        label={t(
                                            "landing.defaultJumpRunDirection",
                                        )}
                                        type="number"
                                        min={0}
                                        max={360}
                                        onInput={updateField}
                                        onClear={() =>
                                            clearField(
                                                "default_jump_run_direction",
                                            )
                                        }
                                    />
                                </FormField>
                                <div class="desc text-rem-0-8">
                                    {t("landing.defaultJumpRunDirectionHelp")}
                                </div>
                            </div>
                            <div>
                                <FormField
                                    id="default_jump_group_count"
                                    label={t("landing.defaultJumperCount")}
                                    layout="plain"
                                    class="field"
                                    labelClassName="font-semibold"
                                >
                                    <ClearableInput
                                        name="default_jump_group_count"
                                        placeholder="6"
                                        value={fields.default_jump_group_count}
                                        label={t("landing.defaultJumperCount")}
                                        type="number"
                                        min={1}
                                        max={100}
                                        onInput={updateField}
                                        onClear={() =>
                                            clearField(
                                                "default_jump_group_count",
                                            )
                                        }
                                    />
                                </FormField>
                                <div class="desc text-rem-0-8">
                                    {t("landing.defaultJumperCountHelp")}
                                </div>
                            </div>
                            <div>
                                <FormField
                                    id="exitHeight"
                                    label={t("landing.defaultExitAltitude")}
                                    layout="plain"
                                    class="field"
                                    labelClassName="font-semibold"
                                >
                                    <ClearableInput
                                        name="exitHeight"
                                        placeholder="4000"
                                        value={fields.exitHeight}
                                        label={t("landing.defaultExitAltitude")}
                                        type="number"
                                        min={801}
                                        onInput={updateField}
                                        onClear={() => clearField("exitHeight")}
                                    />
                                </FormField>
                                <div class="desc text-rem-0-8">
                                    {t("landing.defaultExitAltitudeHelp")}
                                </div>
                            </div>
                        </div>
                    </section>
                </fieldset>
                {fields.exitHeight &&
                    Object.entries(
                        writeMapQuery("map_run_settings", {
                            direction: Number(
                                fields.default_jump_run_direction || 0,
                            ),
                            speedKmh: 157,
                            separationSeconds: 5,
                            exitHeight: Number(fields.exitHeight),
                            wingsuitGlideRatio: DEFAULT_WINGSUIT_GLIDE_RATIO,
                            wingsuitDescentRateMps:
                                DEFAULT_WINGSUIT_DESCENT_RATE_MPS,
                            canopyGlideRatio: DEFAULT_CANOPY_GLIDE_RATIO,
                            canopyDescentRateMps:
                                DEFAULT_CANOPY_DESCENT_RATE_MPS,
                        }),
                    ).map(([name, value]) => (
                        <input type="hidden" name={name} value={value} />
                    ))}
                <input type="hidden" name="save" value="1" />
                <Button class="create-dz mt-2.5" type="submit">
                    {t("landing.createButton")}
                </Button>
            </form>
            <p>{t("landing.savedLocally")}</p>
        </>
    );
}
