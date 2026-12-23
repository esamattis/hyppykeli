import { Button } from "#app/shared/Button.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import { FreefallFields } from "#app/map/FreefallFields.tsx";
import { FreefallHelp } from "#app/map/FreefallHelp.tsx";
import type { JumperDraft } from "#app/map/useJumpRunDrafts.ts";
import type { JumpRunJumper } from "#app/map/types.ts";
import type { ComponentChildren } from "preact";

interface JumperTableProps {
    exitHeight: number;
    drafts: JumperDraft[];
    onDraftChange: (
        index: number,
        field: keyof JumpRunJumper,
        value: string,
    ) => void;
    onChange: (
        index: number,
        field: keyof JumpRunJumper,
        value: number,
    ) => void;
    onRemove: (index: number) => void;
}

function ColumnHeading({
    field,
    children,
}: {
    children: ComponentChildren;
    field: "freefallSpeed" | "openingHeight";
}) {
    return (
        <th
            class="text-rem-0-7 font-semibold"
            scope="col"
            tabindex={0}
            data-tooltip={t(`settings.${field}`)}
        >
            {children}
            <span class="JumpRunSettingsButton-end">
                <FreefallHelp field={field} />
            </span>
        </th>
    );
}

/** The jumpers already on the run, one editable row each. */
export function JumperTable({
    exitHeight,
    drafts,
    onDraftChange,
    onChange,
    onRemove,
}: JumperTableProps) {
    return (
        <>
            <h3 class="current-jumpers-title text-rem-0-8 m-0 mt-2">
                {t("settings.currentJumpers")}
            </h3>
            <table
                class="jumper-table text-rem-0-8"
                aria-label={t("settings.jumpers")}
            >
                <thead>
                    <tr>
                        <th
                            class="text-rem-0-7 font-semibold"
                            scope="col"
                            aria-label={t("settings.jumpers")}
                        >
                            #
                        </th>
                        <ColumnHeading field="freefallSpeed">
                            {t("toolbar.speed")} (km/h)
                        </ColumnHeading>
                        <ColumnHeading field="openingHeight">
                            {t("toolbar.opening")} (m)
                        </ColumnHeading>
                        <th
                            class="text-rem-0-7 font-semibold"
                            scope="col"
                            aria-label={t("common.remove")}
                        />
                    </tr>
                </thead>
                <tbody>
                    {drafts.map((draft, index) => (
                        <tr aria-label={t("settings.jumper", index + 1)}>
                            <th scope="row">{index + 1}</th>
                            <FreefallFields
                                exitHeight={exitHeight}
                                openingDraft={draft.openingHeight}
                                speedDraft={draft.speedKmh}
                                tableCells={true}
                                onDraftChange={(field, value) =>
                                    onDraftChange(index, field, value)
                                }
                                onChange={(field, value) =>
                                    onChange(index, field, value)
                                }
                            />
                            <td>
                                <Button
                                    type="button"
                                    class="remove-jumper p-0"
                                    aria-label={t(
                                        "settings.removeJumper",
                                        index + 1,
                                    )}
                                    data-tooltip={t(
                                        "settings.removeJumper",
                                        index + 1,
                                    )}
                                    onClick={() => onRemove(index)}
                                >
                                    <Icon name="trash" size={16} />
                                </Button>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </>
    );
}
