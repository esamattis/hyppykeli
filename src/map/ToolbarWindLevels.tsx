import { Button } from "#app/shared/Button.tsx";
import { Help } from "#app/shared/Help.tsx";
import { t } from "#app/i18n/index.ts";
import { WindBarbHelp } from "#app/map/WindBarbHelp.tsx";
import type { ComponentChildren } from "preact";

export interface ToolbarWindLevel {
    altitudeTooltip?: string;
    heightLabel: string;
    speedLabel: string;
    id: string;
    label: string;
    text: string;
    knots: number | null;
    graphic: ComponentChildren;
    arrow: ComponentChildren;
    selected: boolean;
}

interface ToolbarWindLevelsProps {
    levels: ToolbarWindLevel[];
    onSelect: (id: string) => void;
}

function WindLevelChoice({
    level,
    onSelect,
}: {
    level: ToolbarWindLevel;
    onSelect: (id: string) => void;
}) {
    return (
        <Button
            type="button"
            class="wind-level-choice p-0 pb-0.5"
            aria-label={`${level.label}: ${level.text}`}
            aria-pressed={level.selected}
            onClick={() => onSelect(level.id)}
        >
            {level.graphic}
            <span
                class="wind-level-speed text-rem-0-5 wind-barb-large:text-rem-0-65 mb-0.5"
                aria-hidden="true"
            >
                {level.speedLabel}
            </span>
            <span
                class="wind-level-height text-rem-0-5 wind-barb-large:text-rem-0-65"
                aria-hidden="true"
            >
                {level.heightLabel}
            </span>
        </Button>
    );
}

function WindProfileLevel({ level }: { level: ToolbarWindLevel }) {
    const tooltipTabIndex = level.altitudeTooltip ? 0 : undefined;

    return (
        <li class="wind-level">
            {level.arrow}
            <div class="wind-level-reading">
                <strong
                    tabindex={tooltipTabIndex}
                    data-tooltip={level.altitudeTooltip}
                >
                    {level.label}
                </strong>
                <div>{level.text}</div>
            </div>
            <div class="wind-level-knots text-rem-1-5">
                {level.graphic}
                {level.knots === null ? null : (
                    <span>{`${level.knots} kt`}</span>
                )}
            </div>
        </li>
    );
}

export function ToolbarWindLevels({
    levels,
    onSelect,
}: ToolbarWindLevelsProps) {
    return (
        <div class="toolbar-actions">
            <div
                class="wind-level-icons p-0"
                role="group"
                aria-label={t("toolbar.windLevels")}
            >
                <div class="wind-level-bar">
                    {levels.map((level) => (
                        <WindLevelChoice level={level} onSelect={onSelect} />
                    ))}
                </div>
                <Help
                    id="wind-barb-help"
                    wide={true}
                    label={t("map.windBarbHelpTitle")}
                >
                    <h3>{t("map.currentWinds")}</h3>
                    <div class="wind-profile">
                        <ul>
                            {levels.map((level) => (
                                <WindProfileLevel
                                    key={level.id}
                                    level={level}
                                />
                            ))}
                        </ul>
                    </div>
                    <WindBarbHelp />
                </Help>
            </div>
        </div>
    );
}
