import { Button } from "#app/shared/Button.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import { useEffect, useState } from "preact/hooks";

export function FullscreenToggle() {
    const [fullscreen, setFullscreen] = useState(!!document.fullscreenElement);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        const update = () => {
            setFullscreen(!!document.fullscreenElement);
            setFailed(false);
        };

        document.addEventListener("fullscreenchange", update);
        update();
        return () => document.removeEventListener("fullscreenchange", update);
    }, []);

    if (!document.fullscreenEnabled) {
        return null;
    }

    async function toggle() {
        setFailed(false);
        try {
            if (document.fullscreenElement) {
                await document.exitFullscreen();
            } else {
                await document.documentElement.requestFullscreen();
            }
        } catch (error) {
            console.warn("Changing the full screen mode failed", error);
            setFailed(true);
        }
    }

    const label = failed
        ? t("fullscreen.error")
        : t(fullscreen ? "fullscreen.exit" : "fullscreen.enter");

    return (
        <Button
            class="FullscreenToggle fullscreen-toggle inline-flex size-11 flex-none items-center justify-center border-transparent bg-transparent p-2 text-text hover:bg-surface-hover"
            aria-label={label}
            data-tooltip={label}
            onClick={toggle}
        >
            <Icon name={fullscreen ? "collapse" : "expand"} size={20} />
        </Button>
    );
}
