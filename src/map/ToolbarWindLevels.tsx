import { cn } from "#app/shared/cn.ts";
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

const CHOICE = cn(
    "wind-level-choice flex min-h-9 w-full shrink-0 flex-col items-center justify-center rounded-none border-0 bg-transparent p-0 pb-0.5 text-text",
    "not-first:border-t not-first:border-t-primary first:rounded-t-sm last:rounded-b-sm",
    "hover:bg-map-control-hover aria-pressed:bg-primary aria-pressed:text-on-primary",
    "wind-barb-large:min-h-12 wind-barb-large:[&>svg]:h-12 wind-barb-large:[&>svg]:w-11",
);

const CHOICE_LABEL =
    "text-3xs leading-[1.1] whitespace-pre-line tabular-nums wind-barb-large:text-2xs";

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
            class={CHOICE}
            aria-label={`${level.label}: ${level.text}`}
            aria-pressed={level.selected}
            onClick={() => onSelect(level.id)}
        >
            {level.graphic}
            <span
                class={cn("wind-level-speed mb-0.5", CHOICE_LABEL)}
                aria-hidden="true"
            >
                {level.speedLabel}
            </span>
            <span
                class={cn("wind-level-height", CHOICE_LABEL)}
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
        <li class="wind-level flex items-center gap-3 [&>svg]:shrink-0 [&>svg]:text-primary">
            {level.arrow}
            <div class="wind-level-reading flex-1">
                <strong
                    tabindex={tooltipTabIndex}
                    data-tooltip={level.altitudeTooltip}
                >
                    {level.label}
                </strong>
                <div>{level.text}</div>
            </div>
            <div class="wind-level-knots flex items-center gap-1.5 text-2xl whitespace-nowrap [&>svg]:size-[2em] [&>svg]:shrink-0 [&>svg]:text-text">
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
        <div class="toolbar-actions pointer-events-none absolute z-800 h-[var(--map-viewport-height,440px)] w-full [container:wind-barb-map/size]">
            <div
                class="wind-level-icons pointer-events-auto absolute top-3 right-3 flex max-h-[calc(var(--map-viewport-height,440px)-(--spacing(10))-env(safe-area-inset-bottom))] w-9 flex-col gap-0.5 p-0 map-busy:invisible wind-barb-large:w-12"
                role="group"
                aria-label={t("toolbar.windLevels")}
            >
                <div class="wind-level-bar flex min-h-0 flex-col overflow-y-auto rounded-sm bg-map-control [scrollbar-width:none]">
                    {levels.map((level) => (
                        <WindLevelChoice level={level} onSelect={onSelect} />
                    ))}
                </div>
                <Help
                    id="wind-barb-help"
                    class="m-0 mt-1.5 self-center bg-map-control hover:bg-map-control-hover"
                    dialogClass="w-[clamp(300px,400px,95cqw)] @min-[700px]/dropzone-map:w-[min(600px,90cqw)]"
                    wide={true}
                    label={t("map.windBarbHelpTitle")}
                >
                    <h3>{t("map.currentWinds")}</h3>
                    <div class="wind-profile">
                        <ul class="mx-0 mt-4 mb-0 grid list-none gap-2 p-0">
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
