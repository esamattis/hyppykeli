import { cn } from "#app/shared/cn.ts";
import { DisplayControls } from "#app/app/DisplayControls.tsx";
import { LanguageSwitch } from "#app/app/LanguageSwitch.tsx";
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
import { NAME } from "#app/weather/state.ts";
import { MENU_OPEN } from "#app/app/menuState.ts";
import {
    forgetPreviousDropzone,
    rememberPreviousDropzone,
} from "#app/state/previousDropzone.ts";
import {
    SAVED_DZs,
    removeSavedDz,
    saveCurrentDz,
} from "#app/state/savedDropzones.ts";
import { clearResponseCache } from "#app/shared/responseCache.ts";
import { IS_MOBILE } from "#app/state/mobileView.ts";
import type { ManualModeHandle } from "#app/manual/ManualMode.tsx";
import type { RefObject } from "preact";

const SECTION =
    "menu-section mt-5 border-t border-border pt-5 first:mt-0 first:border-t-0 first:pt-0";

const DZ_LINK =
    "block rounded-sm bg-surface-soft px-3 py-2.5 text-sm font-semibold wrap-anywhere no-underline hover:bg-surface-hover";

const FOOTER_BUTTON =
    "size-full min-h-11 bg-surface-soft p-2.5 hover:bg-surface-hover";

const OTHER_DZs = [...completeDropzones, ...partialDropzones].sort((a, b) =>
    a.name.localeCompare(b.name),
);

function savePreviousDz(e: MouseEvent) {
    if (e.target instanceof HTMLAnchorElement) {
        rememberPreviousDropzone(e.target.textContent?.trim() ?? "");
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
                    <div class="saved-dz mb-1.5 flex items-center gap-1.5">
                        <a class={cn(DZ_LINK, "flex-1")} href={qs}>
                            {name}
                        </a>
                        <Button
                            class="grid place-items-center border-transparent bg-transparent p-2"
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
        <section class={SECTION} aria-labelledby="menu-dropzones">
            <h2 class="mb-3 text-base" id="menu-dropzones">
                {t("menu.dropzones")}
            </h2>
            {SAVED_DZs.value.length > 0 ? (
                <span class="saved-label mb-1.5 block text-xs text-muted">
                    {t("menu.saved")}
                </span>
            ) : null}
            <SavedDropzones />
            <Button
                class="save-dz mt-1.5 w-full bg-transparent text-sm"
                type="button"
                onClick={() =>
                    saveCurrentDz(prompt(t("menu.namePrompt"), NAME.value))
                }
            >
                {t("menu.saveCurrent")}
            </Button>
            <div
                class="dzs dz-grid mt-4 grid grid-cols-2 gap-1.5"
                onClick={savePreviousDz}
            >
                {OTHER_DZs.map((dz) => (
                    <a class={DZ_LINK} href={dropzoneHref(dz)}>
                        {dz.name}
                    </a>
                ))}
            </div>
        </section>
    );
}

function LanguageSection() {
    return (
        <section class={SECTION} aria-labelledby="menu-language">
            <h2 class="mb-3 text-base" id="menu-language">
                {t("language.label")}
            </h2>
            <LanguageSwitch onSelect={closeMenu} />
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
    manualEditorRef: RefObject<ManualModeHandle | null>;
}) {
    return (
        <>
            <aside
                id="side-menu"
                aria-label={t("menu.label")}
                inert={!MENU_OPEN.value}
                class={cn(
                    "SideMenu side-menu fixed inset-y-0 right-0 z-200 flex w-[min(360px,calc(100vw-48px))] flex-col overflow-hidden overscroll-contain border-l border-border bg-surface shadow-floating",
                    "transition-[translate,visibility] duration-250 ease-[ease] will-change-[translate] motion-reduce:transition-none",
                    // The bottom bar with the menu button stays in reach.
                    IS_MOBILE.value && "bottom-(--bottom-bar-height)",
                    MENU_OPEN.value
                        ? "visible open translate-x-0"
                        : "invisible translate-x-full",
                )}
                onClick={closeMenuOnLinkClick}
            >
                <header class="menu-header sticky top-0 z-1 flex shrink-0 items-center justify-between gap-4 border-b border-border bg-surface p-6">
                    <div>
                        <span class="menu-brand text-xs font-bold tracking-[0.12em] text-primary uppercase">
                            Hyppykeli
                        </span>
                        <h1 class="mx-0 mt-1 mb-0 text-2xl wrap-anywhere">
                            {NAME.value}
                        </h1>
                    </div>
                    <Button
                        class="menu-close grid size-10 shrink-0 place-items-center rounded-full bg-surface-soft p-0"
                        type="button"
                        aria-label={t("menu.close")}
                        onClick={closeMenu}
                    >
                        <Icon name="close" size={20} />
                    </Button>
                </header>
                <div class="menu-content min-h-0 flex-1 overflow-y-auto overscroll-contain px-6 py-4">
                    <DropzoneSection />
                    <LanguageSection />
                    <footer
                        class={cn(
                            SECTION,
                            "menu-footer grid grid-cols-2 gap-2.5 text-xs",
                        )}
                    >
                        <Button
                            class={FOOTER_BUTTON}
                            type="button"
                            onClick={resetCurrentDz}
                        >
                            {t("menu.reset")}
                        </Button>
                        <div class="ManualMode developer-controls min-w-0">
                            <Button
                                class={FOOTER_BUTTON}
                                type="button"
                                aria-haspopup="dialog"
                                aria-controls="developer-mode"
                                onClick={() => manualEditorRef.current?.open()}
                            >
                                {t("manual.title")}
                            </Button>
                        </div>
                    </footer>
                </div>
                <div class="menu-bottom flex shrink-0 items-center gap-2.5 px-6 pt-5 pb-[calc(--spacing(5)+env(safe-area-inset-bottom))]">
                    <a
                        class={cn(
                            "menu-home grid min-h-14 place-items-center rounded-sm border border-border bg-surface-soft px-3.5 text-xs font-semibold text-primary no-underline transition-[background-color] duration-150 hover:bg-surface-hover",
                            IS_MOBILE.value
                                ? "min-w-0 flex-1"
                                : "w-[calc((100%-(--spacing(2.5)))/2)]",
                        )}
                        href="/?no_redirect=1"
                        onClick={forgetPreviousDropzone}
                    >
                        {t("menu.home")}
                    </a>
                    {IS_MOBILE.value && (
                        <DisplayControls class="menu-display-controls" />
                    )}
                </div>
            </aside>
            <ManualMode editorRef={manualEditorRef} onOpen={closeMenu} />
        </>
    );
}

export function FloatingMenuButton() {
    return (
        <Button
            class="FloatingMenuButton menu-burger fixed right-[calc(20px+env(safe-area-inset-right))] bottom-[calc(20px+env(safe-area-inset-bottom))] z-201 grid size-14 place-items-center rounded-full border-0 bg-primary p-0 text-surface shadow-menu hover:bg-primary-hover"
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
