import { cn } from "#app/shared/cn.ts";
import { Button } from "#app/shared/Button.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import { FreefallFields } from "#app/map/FreefallFields.tsx";
import { FreefallHelp } from "#app/map/FreefallHelp.tsx";
import type { JumperDraft } from "#app/map/useJumpRunDrafts.ts";
import type { JumpRunJumper } from "#app/map/types.ts";
import type { ComponentChildren } from "preact";
import { CELL, COLUMN_HEADING, ROW_HEADING } from "#app/shared/tableStyles.ts";

/** Only as wide as the remove button. */
const REMOVE_COLUMN = "w-9 text-end";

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
            class={COLUMN_HEADING}
            scope="col"
            tabindex={0}
            data-tooltip={t(`settings.${field}`)}
        >
            {children}
            <span>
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
            <h3 class="current-jumpers-title col-span-full m-0 mt-2 text-xs">
                {t("settings.currentJumpers")}
            </h3>
            <table
                class="jumper-table col-span-full w-full table-fixed border-collapse text-xs"
                aria-label={t("settings.jumpers")}
            >
                <thead>
                    <tr>
                        <th
                            class={cn(COLUMN_HEADING, "first:w-[3ch]")}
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
                            class={cn(COLUMN_HEADING, REMOVE_COLUMN)}
                            scope="col"
                            aria-label={t("common.remove")}
                        />
                    </tr>
                </thead>
                <tbody>
                    {drafts.map((draft, index) => (
                        <tr aria-label={t("settings.jumper", index + 1)}>
                            <th class={ROW_HEADING} scope="row">
                                {index + 1}
                            </th>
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
                            <td class={cn(CELL, REMOVE_COLUMN)}>
                                <Button
                                    type="button"
                                    class="remove-jumper inline-flex size-9 items-center justify-center border-0 p-0 text-text hover:bg-surface-hover"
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
