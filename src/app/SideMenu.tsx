import { cx } from "#app/shared/cx.ts";
import "./SideMenu.css";
import { Button } from "#app/shared/Button.tsx";
import { ManualMode } from "#app/manual/ManualMode.tsx";
import {
    completeDropzones,
    dropzoneHref,
    partialDropzones,
} from "#app/dropzones.ts";
import { Icon } from "#app/shared/icons.tsx";
import { removeNullish } from "#app/shared/values.ts";
import { t } from "#app/i18n/index.ts";
import { LANGUAGE, setLanguage, type Language } from "#app/i18n/language.ts";
import { NAME } from "#app/weather/state.ts";
import { MENU_OPEN } from "#app/app/menuState.ts";
import {
    SAVED_DZs,
    removeSavedDz,
    saveCurrentDz,
} from "#app/state/savedDropzones.ts";
import { clearResponseCache } from "#app/shared/responseCache.ts";
import type { ManualModeHandle } from "#app/manual/ManualMode.tsx";
import type { RefObject } from "preact";

const OTHER_DZs = [...completeDropzones, ...partialDropzones].sort((a, b) =>
    a.name.localeCompare(b.name),
);

function savePreviousDz(e: MouseEvent) {
    if (e.target instanceof HTMLAnchorElement) {
        localStorage.setItem("previous_dz", e.target.textContent?.trim() ?? "");
    }
}

function closeMenu() {
    MENU_OPEN.value = false;
}

async function resetCurrentDz() {
    const dropzone = OTHER_DZs.find((dz) => dz.name === NAME.value);
    if (dropzone) {
        const url = new URL(location.href);
        url.search = new URL(dropzoneHref(dropzone), url).search;
        history.replaceState(null, "", url);
    }

    await clearResponseCache();
    localStorage.clear();
    location.reload();
}

function removeAfterConfirm(name: string) {
    if (confirm(t("menu.confirmRemove"))) {
        // Keep the target present until outside click detection runs.
        setTimeout(() => removeSavedDz(name));
    }
}

function SavedDropzones() {
    return (
        <div class="dzs" onClick={savePreviousDz}>
            {SAVED_DZs.value.flatMap((dz) => {
                const name = dz.name;
                if (!name) {
                    return [];
                }

                const qs =
                    "?" + new URLSearchParams(removeNullish(dz)).toString();

                return (
                    <div class="saved-dz mb-1.5">
                        <a class="text-rem-0-85 font-semibold" href={qs}>
                            {name}
                        </a>
                        <Button
                            type="button"
                            aria-label={t("menu.removeSaved", name)}
                            onClick={() => removeAfterConfirm(name)}
                        >
                            <Icon name="close" size={16} />
                        </Button>
                    </div>
                );
            })}
        </div>
    );
}

function DropzoneSection() {
    return (
        <section class="menu-section" aria-labelledby="menu-dropzones">
            <h2 class="text-rem-1" id="menu-dropzones">
                {t("menu.dropzones")}
            </h2>
            {SAVED_DZs.value.length > 0 ? (
                <span class="saved-label text-rem-0-8">{t("menu.saved")}</span>
            ) : null}
            <SavedDropzones />
            <Button
                class="save-dz text-rem-0-85 mt-1.5"
                type="button"
                onClick={() =>
                    saveCurrentDz(prompt(t("menu.namePrompt"), NAME.value))
                }
            >
                {t("menu.saveCurrent")}
            </Button>
            <div class="dzs dz-grid mt-4" onClick={savePreviousDz}>
                {OTHER_DZs.map((dz) => (
                    <a
                        class="text-rem-0-85 font-semibold"
                        href={dropzoneHref(dz)}
                    >
                        {dz.name}
                    </a>
                ))}
            </div>
        </section>
    );
}

function LanguageButton({
    language,
    label,
}: {
    language: Language;
    label: string;
}) {
    return (
        <Button
            type="button"
            aria-pressed={LANGUAGE.value === language}
            onClick={() => {
                setLanguage(language);
                closeMenu();
            }}
        >
            {label}
        </Button>
    );
}

function LanguageSection() {
    return (
        <section class="menu-section" aria-labelledby="menu-language">
            <h2 class="text-rem-1" id="menu-language">
                {t("language.label")}
            </h2>
            <div
                class="language-buttons"
                role="group"
                aria-labelledby="menu-language"
            >
                <LanguageButton language="en" label={t("language.english")} />
                <LanguageButton language="fi" label={t("language.finnish")} />
            </div>
        </section>
    );
}

function closeMenuOnLinkClick(e: MouseEvent) {
    if (e.target instanceof Element && e.target.closest("a")) {
        closeMenu();
    }
}

export function SideMenu({
    manualEditorRef,
}: {
    manualEditorRef: RefObject<ManualModeHandle>;
}) {
    return (
        <aside
            id="side-menu"
            aria-label={t("menu.label")}
            inert={!MENU_OPEN.value}
            class={cx(
                "SideMenu",
                MENU_OPEN.value ? "side-menu open" : "side-menu",
            )}
            onClick={closeMenuOnLinkClick}
        >
            <header class="menu-header p-6">
                <div>
                    <span class="menu-brand text-rem-0-75 font-bold">
                        Hyppykeli
                    </span>
                    <h1 class="text-rem-1-4">{NAME.value}</h1>
                </div>
                <Button
                    class="menu-close p-0"
                    type="button"
                    aria-label={t("menu.close")}
                    onClick={closeMenu}
                >
                    <Icon name="close" size={20} />
                </Button>
            </header>
            <div class="menu-content">
                <DropzoneSection />
                <LanguageSection />
                <footer class="menu-section menu-footer text-rem-0-8">
                    <Button type="button" onClick={resetCurrentDz}>
                        {t("menu.reset")}
                    </Button>
                    <ManualMode
                        editorRef={manualEditorRef}
                        onOpen={closeMenu}
                    />
                </footer>
            </div>
            <div class="menu-bottom">
                <a
                    class="menu-home text-rem-0-8 font-semibold px-3.5"
                    href="/?no_redirect=1"
                >
                    {t("menu.home")}
                </a>
            </div>
        </aside>
    );
}

export function FloatingMenuButton() {
    return (
        <Button
            class="FloatingMenuButton menu-burger"
            type="button"
            aria-label={t("menu.label")}
            aria-expanded={MENU_OPEN.value}
            aria-controls="side-menu"
            onClick={() => {
                MENU_OPEN.value = !MENU_OPEN.value;
            }}
        >
            <Icon name={MENU_OPEN.value ? "close" : "menu"} size={24} />
        </Button>
    );
}
