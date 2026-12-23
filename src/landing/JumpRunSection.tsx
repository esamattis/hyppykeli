import { DropzoneField } from "#app/landing/DropzoneField.tsx";
import { FormSection } from "#app/landing/FormSection.tsx";
import { t } from "#app/i18n/index.ts";
import type { DropzoneForm } from "#app/landing/useDropzoneFields.ts";

export function JumpRunSection({ form }: { form: DropzoneForm }) {
    return (
        <FormSection id="jumpRunGroup" title={t("landing.jumpRunGroup")}>
            <div class="fields-grid coordinates-grid grid grid-cols-1 items-start gap-5 min-[700px]:grid-cols-3">
                <div>
                    <DropzoneField
                        form={form}
                        name="default_jump_run_direction"
                        label={t("landing.defaultJumpRunDirection")}
                        inputLabel={t("landing.defaultJumpRunDirection")}
                        placeholder="180"
                        type="number"
                        min={0}
                        max={360}
                        help={t("landing.defaultJumpRunDirectionHelp")}
                    />
                </div>
                <div>
                    <DropzoneField
                        form={form}
                        name="default_jump_group_count"
                        label={t("landing.defaultJumperCount")}
                        inputLabel={t("landing.defaultJumperCount")}
                        placeholder="6"
                        type="number"
                        min={1}
                        max={100}
                        help={t("landing.defaultJumperCountHelp")}
                    />
                </div>
                <div>
                    <DropzoneField
                        form={form}
                        name="exitHeight"
                        label={t("landing.defaultExitAltitude")}
                        inputLabel={t("landing.defaultExitAltitude")}
                        placeholder="4000"
                        type="number"
                        min={801}
                        help={t("landing.defaultExitAltitudeHelp")}
                    />
                </div>
            </div>
        </FormSection>
    );
}
