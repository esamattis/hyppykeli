import {
    completeDropzones,
    dropzoneHref,
    partialDropzones,
} from "#app/dropzones.ts";
import { DropzoneCoordinateMap } from "#app/landing/DropzoneCoordinateMap.tsx";
import { Icon } from "#app/shared/icons.tsx";
import { t } from "#app/i18n/index.ts";
import type { LandingDropzone } from "#app/dropzones.ts";

/** Where the dropzone is, how high, and what its weather data lacks. */
function dropzoneDetails({ municipality, limitation, qs }: LandingDropzone) {
    const elevation =
        qs.elevation === undefined
            ? undefined
            : t("title.elevation", Number(qs.elevation).toFixed(0));

    const location = [municipality, elevation].filter(Boolean).join(" · ");
    return [location, limitation?.()].filter(Boolean).join(". ");
}

function DropzoneLink({ dropzone }: { dropzone: LandingDropzone }) {
    const { name, place } = dropzone;
    const details = dropzoneDetails(dropzone);

    return (
        <a
            class="flex h-full min-h-14 items-center gap-3 bg-surface-soft px-3.5 py-2.5 text-text no-underline visited:text-text hover:bg-surface-hover hover:text-text focus-visible:-outline-offset-3"
            href={dropzoneHref(dropzone)}
        >
            {/* Places without an aerodrome code are listed by their name. */}
            {name !== place && (
                <span class="w-12 shrink-0 font-heading text-primary">
                    {name}
                </span>
            )}
            <span class="min-w-0 flex-1 leading-snug">
                <span class="block font-semibold">{place}</span>
                {details && (
                    <span class="block text-sm text-muted">{details}</span>
                )}
            </span>
            <Icon name="forward" size={18} class="text-muted" />
        </a>
    );
}

function DropzoneList({
    title,
    dropzones,
}: {
    title: string;
    dropzones: LandingDropzone[];
}) {
    const sorted = [...dropzones].sort((a, b) => a.name.localeCompare(b.name));

    return (
        <>
            <h3 class="mt-6 mb-2.5">{title}</h3>
            {/* The border color shows through the gaps as divider lines. */}
            <ul class="DropzoneList dz-list m-0 grid list-none gap-px overflow-hidden rounded-sm border border-border bg-border p-0 desktop:grid-cols-2">
                {sorted.map((dz) => (
                    <li class="desktop:last:odd:col-span-2" key={dz.name}>
                        <DropzoneLink dropzone={dz} />
                    </li>
                ))}
            </ul>
        </>
    );
}

export function Dropzones({
    onSelect,
}: {
    onSelect: (lat: string, lon: string) => void;
}) {
    return (
        <>
            <h2>{t("landing.dropzones")}</h2>
            <p class="mt-0 text-xs">{t("landing.mapHelp")}</p>
            <DropzoneCoordinateMap onSelect={onSelect} />
            <DropzoneList
                title={t("landing.complete")}
                dropzones={completeDropzones}
            />
            <DropzoneList
                title={t("landing.partial")}
                dropzones={partialDropzones}
            />
        </>
    );
}
