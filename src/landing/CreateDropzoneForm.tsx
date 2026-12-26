import { Button } from "#app/shared/Button.tsx";
import { JumpRunSection } from "#app/landing/JumpRunSection.tsx";
import { LocationSection } from "#app/landing/LocationSection.tsx";
import { MapRunSettingsInputs } from "#app/landing/MapRunSettingsInputs.tsx";
import { WeatherSection } from "#app/landing/WeatherSection.tsx";
import { useDropzoneFields } from "#app/landing/useDropzoneFields.ts";
import { useLocationSuggestions } from "#app/landing/useLocationSuggestions.ts";
import { useNearbyStations } from "#app/landing/useNearbyStations.ts";
import { t } from "#app/i18n/index.ts";
import { useEffect, useRef } from "preact/hooks";
import type { LandingCoordinateSelection } from "#app/landing/api.ts";
import type { StationSource } from "#app/landing/useNearbyStations.ts";
import type { TargetedEvent, TargetedSubmitEvent } from "preact";

/**
 * Whether an input must not appear in the dropzone URL: empty values, form-only
 * controls and the id of the station source that was not selected.
 */
function isLeftOutOfQuery(
    input: HTMLInputElement,
    stationSource: StationSource,
) {
    const formOnly = input.type === "radio" || input.name === "exitHeight";

    const unselectedStation =
        (input.name === "fmisid" && stationSource !== "fmi") ||
        (input.name === "roadsid" && stationSource !== "fintraffic");

    return formOnly || input.value.trim() === "" || unselectedStation;
}

export function CreateDropzoneForm({
    coordinates,
}: {
    coordinates: LandingCoordinateSelection | null;
}) {
    const formRef = useRef<HTMLFormElement>(null);
    const form = useDropzoneFields();
    const { fields, setFields } = form;

    // Show the location picked on the map and move the visitor to the form.
    useEffect(() => {
        if (!coordinates) {
            return;
        }

        setFields((current) => ({ ...current, ...coordinates }));
        formRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        formRef.current?.querySelector("input")?.focus({ preventScroll: true });
    }, [coordinates]);

    const { forgetSuggestion } = useLocationSuggestions(coordinates, setFields);

    const { stations, stationSource, setStationSource } = useNearbyStations(
        fields.lat,
        fields.lon,
        setFields,
    );

    const trackedForm = {
        ...form,
        updateField(event: TargetedEvent<HTMLInputElement>) {
            forgetSuggestion(event.currentTarget.name);
            form.updateField(event);
        },
    };

    function submitForm(event: TargetedSubmitEvent<HTMLFormElement>) {
        const inputs =
            event.currentTarget.querySelectorAll<HTMLInputElement>(
                "input[name]",
            );

        for (const input of inputs) {
            if (isLeftOutOfQuery(input, stationSource)) {
                input.disabled = true;
            }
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
                <fieldset class="mx-0 my-4 min-w-0 border-0 p-0">
                    <LocationSection form={trackedForm} />
                    <WeatherSection
                        form={trackedForm}
                        stations={stations}
                        stationSource={stationSource}
                        onStationSourceChange={setStationSource}
                    />
                    <JumpRunSection form={trackedForm} />
                </fieldset>
                {fields.exitHeight && (
                    <MapRunSettingsInputs
                        direction={fields.default_jump_run_direction}
                        exitHeight={fields.exitHeight}
                    />
                )}
                <input type="hidden" name="save" value="1" />
                <Button class="create-dz mt-2.5" type="submit">
                    {t("landing.createButton")}
                </Button>
            </form>
            <p>{t("landing.savedLocally")}</p>
        </>
    );
}
