import "./MapHelp.css";
import { t } from "#app/i18n/index.ts";

export function MapHelp() {
    return (
        <div class="MapHelp">
            <h3>{t("map.symbolsHelpTitle")}</h3>
            <ul class="symbols p-0">
                <li>
                    <svg
                        viewBox="0 0 64 44"
                        aria-hidden="true"
                        stroke-width="3"
                    >
                        <path
                            class="run"
                            d="M 3 22 H 61"
                            stroke-dasharray="5 5"
                        />
                        <circle class="first" cx="15" cy="22" r="5" />
                        <circle class="run" cx="32" cy="22" r="5" />
                        <circle class="last" cx="49" cy="22" r="5" />
                    </svg>
                    <span>{t("map.symbolsRunHelp")}</span>
                </li>
                <li>
                    <svg class="drift" viewBox="0 0 64 44" aria-hidden="true">
                        <path d="M 4 7 C 35 7 12 24 35 24" stroke-width="4" />
                        <path d="M 35 24 Q 48 24 58 38" stroke-width="1.5" />
                    </svg>
                    <span>{t("map.symbolsDriftHelp")}</span>
                </li>
                <li>
                    <svg viewBox="0 0 64 44" aria-hidden="true">
                        <circle
                            class="canopy"
                            cx="32"
                            cy="22"
                            r="14"
                            stroke-width="2"
                            stroke-dasharray="5 4"
                        />
                    </svg>
                    <span>{t("map.symbolsCanopyReachHelp")}</span>
                </li>
                <li>
                    <svg viewBox="0 0 64 44" aria-hidden="true">
                        <circle
                            class="wingsuit"
                            cx="30"
                            cy="22"
                            r="20"
                            stroke-width="2"
                            stroke-dasharray="5 4"
                        />
                        <circle
                            class="canopy"
                            cx="35"
                            cy="22"
                            r="7"
                            stroke-width="1.5"
                            stroke-dasharray="3 3"
                        />
                    </svg>
                    <span>{t("map.symbolsWingsuitReachHelp")}</span>
                </li>
                <li>
                    <svg
                        class="wind"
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
