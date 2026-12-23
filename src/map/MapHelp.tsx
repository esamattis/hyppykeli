import { cn } from "#app/shared/cn.ts";
import { t } from "#app/i18n/index.ts";

const ITEM =
    "grid grid-cols-[44px_minmax(0,1fr)] items-start gap-2 min-[500px]:grid-cols-[64px_minmax(0,1fr)] min-[500px]:gap-3";

const SYMBOL =
    "h-11 w-11 fill-none [stroke-linecap:round] [stroke-linejoin:round] min-[500px]:w-16";

const RUN = "run stroke-map-direction";

const CANOPY =
    "canopy fill-[color-mix(in_srgb,var(--color-map-canopy-reach)_15%,transparent)] stroke-map-canopy-reach";

const WINGSUIT =
    "wingsuit fill-[color-mix(in_srgb,var(--color-map-wingsuit-reach)_15%,transparent)] stroke-map-wingsuit-reach";

export function MapHelp() {
    return (
        <div class="MapHelp">
            <h3>{t("map.symbolsHelpTitle")}</h3>
            <ul class="symbols grid list-none gap-4 p-0">
                <li class={ITEM}>
                    <svg
                        class={SYMBOL}
                        viewBox="0 0 64 44"
                        aria-hidden="true"
                        stroke-width="3"
                    >
                        <path
                            class={RUN}
                            d="M 3 22 H 61"
                            stroke-dasharray="5 5"
                        />
                        <circle
                            class="first stroke-map-first-jumper"
                            cx="15"
                            cy="22"
                            r="5"
                        />
                        <circle class={RUN} cx="32" cy="22" r="5" />
                        <circle
                            class="last stroke-map-last-jumper"
                            cx="49"
                            cy="22"
                            r="5"
                        />
                    </svg>
                    <span>{t("map.symbolsRunHelp")}</span>
                </li>
                <li class={ITEM}>
                    <svg
                        class={cn("drift stroke-map-drift", SYMBOL)}
                        viewBox="0 0 64 44"
                        aria-hidden="true"
                    >
                        <path d="M 4 7 C 35 7 12 24 35 24" stroke-width="4" />
                        <path d="M 35 24 Q 48 24 58 38" stroke-width="1.5" />
                    </svg>
                    <span>{t("map.symbolsDriftHelp")}</span>
                </li>
                <li class={ITEM}>
                    <svg class={SYMBOL} viewBox="0 0 64 44" aria-hidden="true">
                        <circle
                            class={CANOPY}
                            cx="32"
                            cy="22"
                            r="14"
                            stroke-width="2"
                            stroke-dasharray="5 4"
                        />
                    </svg>
                    <span>{t("map.symbolsCanopyReachHelp")}</span>
                </li>
                <li class={ITEM}>
                    <svg class={SYMBOL} viewBox="0 0 64 44" aria-hidden="true">
                        <circle
                            class={WINGSUIT}
                            cx="30"
                            cy="22"
                            r="20"
                            stroke-width="2"
                            stroke-dasharray="5 4"
                        />
                        <circle
                            class={CANOPY}
                            cx="35"
                            cy="22"
                            r="7"
                            stroke-width="1.5"
                            stroke-dasharray="3 3"
                        />
                    </svg>
                    <span>{t("map.symbolsWingsuitReachHelp")}</span>
                </li>
                <li class={ITEM}>
                    <svg
                        class={cn("wind stroke-map-wind", SYMBOL)}
                        viewBox="0 0 64 44"
                        aria-hidden="true"
                        stroke-width="2"
                    >
                        <path d="M 6 12 H 45 M 38 5 L 45 12 L 38 19 M 15 28 H 35 M 8 36 H 56" />
                    </svg>
                    <span>{t("map.symbolsWindHelp")}</span>
                </li>
            </ul>
            <h3>{t("map.featuresHelpTitle")}</h3>
            <p>{t("map.featuresHelp")}</p>
            <h3>{t("map.accuracyHelpTitle")}</h3>
            <p>{t("map.accuracyHelp")}</p>
        </div>
    );
}
