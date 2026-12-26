import { MENU_OPEN } from "#app/app/menuState.ts";
import { t } from "#app/i18n/index.ts";
import { Button } from "#app/shared/Button.tsx";
import { cn } from "#app/shared/cn.ts";
import { Icon } from "#app/shared/icons.tsx";
import {
    MOBILE_MAP_EXPANDED,
    MOBILE_VIEW,
    showMobileView,
} from "#app/state/mobileView.ts";
import type { TranslationKey } from "#app/i18n/index.ts";
import type { IconProps } from "#app/shared/icons.tsx";
import type { MobileView } from "#app/state/mobileView.ts";
import type { ComponentProps } from "preact";

const VIEWS = [
    { view: "winds", icon: "windCompass", label: "weather.winds" },
    { view: "charts", icon: "lineChart", label: "nav.charts" },
    { view: "clouds", icon: "clouds", label: "weather.clouds" },
    { view: "jump-run", icon: "jumpRun", label: "map.title" },
] as const satisfies {
    view: MobileView;
    icon: IconProps["name"];
    label: TranslationKey;
}[];

function BarButton({
    icon,
    label,
    selected,
    class: className,
    ...props
}: {
    icon: IconProps["name"];
    label: string;
    selected: boolean;
} & ComponentProps<typeof Button>) {
    return (
        <Button
            {...props}
            class={cn(
                "flex min-w-0 flex-1 flex-col items-center justify-center gap-0.5 rounded-none border-0 bg-transparent p-0 text-2xs leading-[1.2] whitespace-nowrap hover:bg-transparent focus-visible:-outline-offset-3",
                selected ? "text-primary" : "text-muted",
                className,
            )}
        >
            <span
                class={cn(
                    "grid h-7 w-14 max-w-full place-items-center rounded-full transition-[background-color] duration-150",
                    selected && "bg-surface-hover",
                )}
            >
                <Icon name={icon} size={24} />
            </span>
            {label}
        </Button>
    );
}

/** Switches between the views of the weather page on small screens. */
export function BottomBar() {
    if (MOBILE_MAP_EXPANDED.value) {
        return null;
    }

    const menuOpen = MENU_OPEN.value;

    return (
        <nav
            class="BottomBar bottom-bar fixed inset-x-0 bottom-0 z-150 flex h-(--bottom-bar-height) border-0 border-t border-solid border-border bg-surface px-1 pb-[env(safe-area-inset-bottom)]"
            aria-label={t("nav.label")}
        >
            {VIEWS.map(({ view, icon, label }) => {
                const current = MOBILE_VIEW.value === view;

                return (
                    <BarButton
                        key={view}
                        icon={icon}
                        label={t(label)}
                        selected={current && !menuOpen}
                        aria-current={current ? "page" : undefined}
                        onClick={() => showMobileView(view)}
                    />
                );
            })}
            <BarButton
                class="menu-burger"
                icon={menuOpen ? "close" : "menu"}
                label={t("menu.label")}
                selected={menuOpen}
                aria-expanded={menuOpen}
                aria-controls="side-menu"
                onClick={() => {
                    MENU_OPEN.value = !menuOpen;
                }}
            />
        </nav>
    );
}
