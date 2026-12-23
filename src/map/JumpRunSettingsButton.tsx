import "./JumpRunSettingsButton.css";
import { Button } from "#app/shared/Button.tsx";
import { FieldHelp, FormField, NumberInput } from "#app/shared/FormFields.tsx";
import { DROPZONE_ELEVATION, navigateQs } from "#app/state/query.ts";
import { Dialog } from "#app/shared/Dialog.tsx";
import { ManualWindTable } from "#app/manual/ManualWindTable.tsx";
import { FreefallHelp } from "#app/map/FreefallHelp.tsx";
import { ToolbarButton } from "#app/shared/ToolbarButton.tsx";
import { Icon, WindArrow } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import { FreefallFields } from "#app/map/FreefallFields.tsx";
import { SpeedPresets } from "#app/map/SpeedPresets.tsx";
import { useId, useRef, useState } from "preact/hooks";
import type { JumpRunSettings, JumpRunJumper } from "#app/map/types.ts";

interface JumpRunJumperDraft {
    speedKmh: string;
    openingHeight: string;
}

export interface JumpRunControlsProps {
    settings: JumpRunSettings;
    defaultJumperCount: number;
    jumpers: JumpRunJumper[];
    nextJumper: JumpRunJumper;
    onNextJumperChange: (
        jumper: JumpRunJumper | ((current: JumpRunJumper) => JumpRunJumper),
    ) => void;
    onJumpersChange: (jumpers: JumpRunJumper[]) => void;
    onChange: (settings: JumpRunSettings) => void;
    onDefaultJumperCountChange: (count: number) => void;
    directionActive: boolean;
    canAim: boolean;
    selectedWindDirection: number | null;
    onToggleDirection: () => void;
    onResetDirection: () => void;
    onAdd: () => void;
}

export function JumpRunSettingsButton({
    settings,
    defaultJumperCount,
    jumpers,
    nextJumper,
    onNextJumperChange,
    onChange,
    onDefaultJumperCountChange,
    onJumpersChange,
    onAdd,
}: JumpRunControlsProps) {
    const titleId = useId();
    const [windSession, setWindSession] = useState(0);
    const dialogRef = useRef<HTMLDialogElement>(null);
    const [speedDraft, setSpeedDraft] = useState(String(settings.speedKmh));
    const [separationDraft, setSeparationDraft] = useState(
        String(settings.separationSeconds),
    );
    const [elevationDraft, setElevationDraft] = useState(
        String(DROPZONE_ELEVATION.value),
    );
    const [exitDraft, setExitDraft] = useState(String(settings.exitHeight));
    const [wingsuitGlideDraft, setWingsuitGlideDraft] = useState(
        String(settings.wingsuitGlideRatio),
    );
    const [wingsuitDescentDraft, setWingsuitDescentDraft] = useState(
        String(Number((settings.wingsuitDescentRateMps * 3.6).toFixed(6))),
    );
    const [glideDraft, setGlideDraft] = useState(
        String(settings.canopyGlideRatio),
    );
    const [descentDraft, setDescentDraft] = useState(
        String(settings.canopyDescentRateMps),
    );
    const [nextDraft, setNextDraft] = useState({
        openingHeight: String(nextJumper.openingHeight),
        speedKmh: String(nextJumper.speedKmh),
    });
    const [jumperDrafts, setJumperDrafts] = useState<JumpRunJumperDraft[]>([]);
    const updateJumper = (
        index: number,
        key: keyof JumpRunJumper,
        value: number,
    ) => {
        onJumpersChange(
            jumpers.map((jumper, i) =>
                i === index ? { ...jumper, [key]: value } : jumper,
            ),
        );
    };
    const removeJumper = (index: number) => {
        setJumperDrafts((drafts) => drafts.filter((_, i) => i !== index));
        onJumpersChange(jumpers.filter((_, i) => i !== index));
    };
    const addJumper = () => {
        setJumperDrafts((drafts) => [
            ...drafts,
            {
                openingHeight: String(nextJumper.openingHeight),
                speedKmh: String(nextJumper.speedKmh),
            },
        ]);
        onAdd();
    };
    const open = () => {
        setWindSession((session) => session + 1);
        setNextDraft({
            openingHeight: String(nextJumper.openingHeight),
            speedKmh: String(nextJumper.speedKmh),
        });
        setElevationDraft(String(DROPZONE_ELEVATION.value));
        setExitDraft(String(settings.exitHeight));
        setWingsuitGlideDraft(String(settings.wingsuitGlideRatio));
        setWingsuitDescentDraft(
            String(Number((settings.wingsuitDescentRateMps * 3.6).toFixed(6))),
        );
        setGlideDraft(String(settings.canopyGlideRatio));
        setDescentDraft(String(settings.canopyDescentRateMps));
        setJumperDrafts(
            jumpers.map((jumper) => ({
                speedKmh: String(jumper.speedKmh),
                openingHeight: String(jumper.openingHeight),
            })),
        );
        setSpeedDraft(String(settings.speedKmh));
        setSeparationDraft(String(settings.separationSeconds));
        dialogRef.current?.showModal();
    };
    return (
        <>
            <ToolbarButton
                label={t("settings.jumpRun")}
                icon="settings"
                hasPopup="dialog"
                onClick={open}
            />
            <Dialog
                class="JumpRunSettingsButton"
                dialogRef={dialogRef}
                labelledBy={titleId}
            >
                <h2 class="text-rem-1-15" id={titleId}>
                    {t("settings.jumpRun")}
                </h2>
                <form onSubmit={(event: SubmitEvent) => event.preventDefault()}>
                    <FormField
                        id={`${titleId}-direction`}
                        label={t("settings.jumpRunDirection")}
                        class="direction-field"
                        labelClassName="setting-label"
                        help={
                            <FieldHelp
                                title={t("settings.jumpRunDirection")}
                                wide={true}
                            >
                                <p>{t("settings.jumpRunDirectionHelp")}</p>
                            </FieldHelp>
                        }
                    >
                        <span class="direction-row">
                            <input
                                type="range"
                                id={`${titleId}-direction`}
                                aria-label={t("settings.jumpRunDirection")}
                                min="0"
                                max="360"
                                step="1"
                                value={settings.direction}
                                onInput={(event: Event) =>
                                    onChange({
                                        ...settings,
                                        direction: Number(
                                            (
                                                event.currentTarget as HTMLInputElement
                                            ).value,
                                        ),
                                    })
                                }
                            />
                            <span class="direction-reading text-rem-0-8">
                                <WindArrow
                                    // WindArrow takes the origin; jump run direction is the ground track.
                                    direction={(settings.direction + 180) % 360}
                                />
                                <output class="direction-value">
                                    {Math.round(settings.direction)}°
                                </output>
                            </span>
                        </span>
                    </FormField>
                    <FormField
                        id={`${titleId}-elevation`}
                        label={t("settings.elevation")}
                        class="setting-with-help"
                        labelClassName="setting-label"
                        help={
                            <FieldHelp
                                title={t("settings.elevation")}
                                tooltip={t("settings.elevationTooltip")}
                            >
                                <p>{t("settings.elevationHelp")}</p>
                            </FieldHelp>
                        }
                    >
                        <NumberInput
                            id={`${titleId}-elevation`}
                            min={0}
                            max={4200}
                            step="any"
                            value={elevationDraft}
                            onDraftChange={setElevationDraft}
                            onValueChange={(_value, input) =>
                                navigateQs(
                                    { elevation: input.value || undefined },
                                    { replace: true },
                                )
                            }
                        />
                    </FormField>
                    <FormField
                        id={`${titleId}-exit`}
                        label={t("settings.exitHeight")}
                        class="setting-with-help"
                        labelClassName="setting-label"
                        help={
                            <FieldHelp
                                title={t("settings.exitHeight")}
                                tooltip={t("settings.exitHeightTooltip")}
                            >
                                <p>{t("settings.exitExplanation")}</p>
                                <p>{t("settings.profileRange")}</p>
                                <p>{t("settings.altitudeReferenceHelp")}</p>
                            </FieldHelp>
                        }
                    >
                        <NumberInput
                            id={`${titleId}-exit`}
                            required={true}
                            min={
                                Math.max(
                                    800,
                                    nextJumper.openingHeight,
                                    ...jumpers.map(
                                        (jumper) => jumper.openingHeight,
                                    ),
                                ) + 1
                            }
                            step={1}
                            value={exitDraft}
                            onDraftChange={setExitDraft}
                            onValueChange={(value) =>
                                onChange({ ...settings, exitHeight: value })
                            }
                        />
                    </FormField>
                    <FormField
                        id={`${titleId}-speed`}
                        label={t("settings.jumpRunSpeed")}
                        class="setting-with-help"
                        labelClassName="setting-label"
                        help={
                            <FieldHelp
                                title={t("settings.jumpRunSpeed")}
                                tooltip={t("settings.jumpRunSpeedTooltip")}
                                wide={true}
                            >
                                <p>{t("settings.speedExplanation")}</p>
                            </FieldHelp>
                        }
                    >
                        <NumberInput
                            id={`${titleId}-speed`}
                            required={true}
                            min={1}
                            max={1000}
                            step={1}
                            value={speedDraft}
                            onDraftChange={setSpeedDraft}
                            onValueChange={(value) =>
                                onChange({ ...settings, speedKmh: value })
                            }
                        />
                    </FormField>
                    <FormField
                        id={`${titleId}-interval`}
                        label={t("settings.jumperInterval")}
                        class="setting-with-help"
                        labelClassName="setting-label"
                        help={
                            <FieldHelp
                                title={t("settings.jumperInterval")}
                                tooltip={t("settings.jumperIntervalTooltip")}
                            >
                                <p>{t("settings.jumperIntervalHelp")}</p>
                            </FieldHelp>
                        }
                    >
                        <NumberInput
                            id={`${titleId}-interval`}
                            required={true}
                            min={1}
                            max={120}
                            step={1}
                            value={separationDraft}
                            onDraftChange={setSeparationDraft}
                            onValueChange={(value) =>
                                onChange({
                                    ...settings,
                                    separationSeconds: value,
                                })
                            }
                        />
                    </FormField>
                    <FormField
                        id={`${titleId}-count`}
                        label={t("settings.defaultJumperCount")}
                        class="setting-with-help"
                        labelClassName="setting-label"
                        help={
                            <FieldHelp
                                title={t("settings.defaultJumperCount")}
                                tooltip={t(
                                    "settings.defaultJumperCountTooltip",
                                )}
                            >
                                <p>{t("settings.defaultJumperCountHelp")}</p>
                            </FieldHelp>
                        }
                    >
                        <NumberInput
                            id={`${titleId}-count`}
                            min={1}
                            max={100}
                            step={1}
                            value={defaultJumperCount}
                            onValueChange={onDefaultJumperCountChange}
                        />
                    </FormField>
                    <FormField
                        id={`${titleId}-wingsuit-glide`}
                        label={t("settings.wingsuitGlideRatio")}
                        class="setting-with-help wingsuit-glide-field"
                        labelClassName="setting-label"
                        help={
                            <FieldHelp
                                title={t("settings.wingsuitGlideRatio")}
                                tooltip={t(
                                    "settings.wingsuitGlideRatioTooltip",
                                )}
                                wide={true}
                            >
                                <p>{t("settings.wingsuitGlideRatioHelp")}</p>
                            </FieldHelp>
                        }
                    >
                        <NumberInput
                            id={`${titleId}-wingsuit-glide`}
                            required={true}
                            min={0.1}
                            step="any"
                            value={wingsuitGlideDraft}
                            onDraftChange={setWingsuitGlideDraft}
                            onValueChange={(value) =>
                                onChange({
                                    ...settings,
                                    wingsuitGlideRatio: value,
                                })
                            }
                        />
                    </FormField>
                    <FormField
                        id={`${titleId}-wingsuit-descent`}
                        label={t("settings.wingsuitDescentRate")}
                        class="setting-with-help"
                        labelClassName="setting-label"
                        help={
                            <FieldHelp
                                title={t("settings.wingsuitDescentRate")}
                                tooltip={t(
                                    "settings.wingsuitDescentRateTooltip",
                                )}
                                wide={true}
                            >
                                <p>{t("settings.wingsuitDescentRateHelp")}</p>
                            </FieldHelp>
                        }
                    >
                        <NumberInput
                            id={`${titleId}-wingsuit-descent`}
                            required={true}
                            min={0.1}
                            step="any"
                            value={wingsuitDescentDraft}
                            onDraftChange={setWingsuitDescentDraft}
                            onValueChange={(value) =>
                                onChange({
                                    ...settings,
                                    wingsuitDescentRateMps: value / 3.6,
                                })
                            }
                        />
                    </FormField>
                    <FormField
                        id={`${titleId}-canopy-glide`}
                        label={t("settings.canopyGlideRatio")}
                        class="setting-with-help canopy-glide-field"
                        labelClassName="setting-label"
                        help={
                            <FieldHelp
                                title={t("settings.canopyGlideRatio")}
                                tooltip={t("settings.canopyGlideRatioTooltip")}
                                wide={true}
                            >
                                <p>{t("settings.canopyGlideRatioHelp")}</p>
                            </FieldHelp>
                        }
                    >
                        <NumberInput
                            id={`${titleId}-canopy-glide`}
                            required={true}
                            min={0.1}
                            step="any"
                            value={glideDraft}
                            onDraftChange={setGlideDraft}
                            onValueChange={(value) =>
                                onChange({
                                    ...settings,
                                    canopyGlideRatio: value,
                                })
                            }
                        />
                    </FormField>
                    <FormField
                        id={`${titleId}-canopy-descent`}
                        label={t("settings.canopyDescentRate")}
                        class="setting-with-help"
                        labelClassName="setting-label"
                        help={
                            <FieldHelp
                                title={t("settings.canopyDescentRate")}
                                tooltip={t("settings.canopyDescentRateTooltip")}
                                wide={true}
                            >
                                <p>{t("settings.canopyDescentRateHelp")}</p>
                            </FieldHelp>
                        }
                    >
                        <NumberInput
                            id={`${titleId}-canopy-descent`}
                            required={true}
                            min={0.1}
                            step="any"
                            value={descentDraft}
                            onDraftChange={setDescentDraft}
                            onValueChange={(value) =>
                                onChange({
                                    ...settings,
                                    canopyDescentRateMps: value,
                                })
                            }
                        />
                    </FormField>
                    <fieldset class="next-jumper px-2.5 pt-2 pb-2.5">
                        <legend class="text-rem-0-8">
                            {t("settings.nextJumper")}
                        </legend>
                        <p class="next-jumper-help text-rem-0-7 m-0 mb-1">
                            {t("settings.nextJumperHelp")}
                        </p>
                        <FreefallFields
                            exitHeight={settings.exitHeight}
                            openingDraft={nextDraft.openingHeight}
                            speedDraft={nextDraft.speedKmh}
                            onDraftChange={(key, value) =>
                                setNextDraft((current) => ({
                                    ...current,
                                    [key]: value,
                                }))
                            }
                            onChange={(key, value) =>
                                onNextJumperChange((current) => ({
                                    ...current,
                                    [key]: value,
                                }))
                            }
                        />
                        <SpeedPresets
                            onSelect={(speedKmh) => {
                                setNextDraft((current) => ({
                                    ...current,
                                    speedKmh: String(speedKmh),
                                }));
                                onNextJumperChange((current) => ({
                                    ...current,
                                    speedKmh,
                                }));
                            }}
                        />
                        <Button
                            type="button"
                            class="add-jumper text-rem-0-8 py-1.5 px-2"
                            onClick={addJumper}
                        >
                            <Icon name="plus" size={16} />
                            {t("settings.addJumper")}
                        </Button>
                    </fieldset>
                    {jumperDrafts.length > 0 && (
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
                                        <th
                                            class="text-rem-0-7 font-semibold"
                                            scope="col"
                                            tabindex={0}
                                            data-tooltip={t(
                                                "settings.freefallSpeed",
                                            )}
                                        >
                                            {t("toolbar.speed")} (km/h)
                                            <span class="JumpRunSettingsButton-end">
                                                <FreefallHelp field="freefallSpeed" />
                                            </span>
                                        </th>
                                        <th
                                            class="text-rem-0-7 font-semibold"
                                            scope="col"
                                            tabindex={0}
                                            data-tooltip={t(
                                                "settings.openingHeight",
                                            )}
                                        >
                                            {t("toolbar.opening")} (m)
                                            <span class="JumpRunSettingsButton-end">
                                                <FreefallHelp field="openingHeight" />
                                            </span>
                                        </th>
                                        <th
                                            class="text-rem-0-7 font-semibold"
                                            scope="col"
                                            aria-label={t("common.remove")}
                                        />
                                    </tr>
                                </thead>
                                <tbody>
                                    {jumperDrafts.map((jumper, index) => (
                                        <tr
                                            aria-label={t(
                                                "settings.jumper",
                                                index + 1,
                                            )}
                                        >
                                            <th scope="row">{index + 1}</th>
                                            <FreefallFields
                                                exitHeight={settings.exitHeight}
                                                openingDraft={
                                                    jumper.openingHeight
                                                }
                                                speedDraft={jumper.speedKmh}
                                                tableCells={true}
                                                onDraftChange={(key, value) =>
                                                    setJumperDrafts((drafts) =>
                                                        drafts.map((draft, i) =>
                                                            i === index
                                                                ? {
                                                                      ...draft,
                                                                      [key]: value,
                                                                  }
                                                                : draft,
                                                        ),
                                                    )
                                                }
                                                onChange={(key, value) =>
                                                    updateJumper(
                                                        index,
                                                        key,
                                                        value,
                                                    )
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
                                                    onClick={() =>
                                                        removeJumper(index)
                                                    }
                                                >
                                                    <Icon
                                                        name="trash"
                                                        size={16}
                                                    />
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </>
                    )}
                </form>
                <ManualWindTable
                    refreshKey={windSession}
                    idPrefix={titleId}
                    tableClassName="jump-run-wind-table"
                    explainDrift={true}
                />
            </Dialog>
        </>
    );
}
