import { DropzoneField } from "#app/landing/DropzoneField.tsx";
import { FormSection } from "#app/landing/FormSection.tsx";
import { t } from "#app/i18n/index.ts";
import type { DropzoneForm } from "#app/landing/useDropzoneFields.ts";

export function LocationSection({ form }: { form: DropzoneForm }) {
    return (
        <FormSection id="locationGroup" title={t("landing.locationGroup")}>
            <DropzoneField
                form={form}
                name="name"
                label={t("landing.name")}
                inputLabel={t("landing.nameInput")}
                placeholder="My DZ"
                required={true}
            />
            <div class="fields-grid coordinates-grid mt-4 grid grid-cols-1 items-start gap-5 min-[700px]:grid-cols-3">
                <div>
                    <DropzoneField
                        form={form}
                        name="lat"
                        label={t("landing.latitude")}
                        inputLabel={t("landing.latitudeInput")}
                        placeholder="60.1234"
                        onPaste={form.pasteCoordinates}
                    />
                </div>
                <div>
                    <DropzoneField
                        form={form}
                        name="lon"
                        label={t("landing.longitude")}
                        inputLabel={t("landing.longitudeInput")}
                        placeholder="24.1234"
                        help={t("landing.decimal")}
                    />
                </div>
                <div>
                    <DropzoneField
                        form={form}
                        name="elevation"
                        label={t("settings.elevation")}
                        inputLabel={t("settings.elevation")}
                        placeholder="0"
                        type="number"
                        step="any"
                        min={0}
                        max={4200}
                        help={t("settings.elevationHelp")}
                    />
                </div>
            </div>
        </FormSection>
    );
}
