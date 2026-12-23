import {
    completeDropzones,
    dropzoneHref,
    partialDropzones,
} from "#app/dropzones.ts";
import { DropzoneCoordinateMap } from "#app/landing/DropzoneCoordinateMap.tsx";
import { t } from "#app/i18n/index.ts";
import type { LandingDropzone } from "#app/dropzones.ts";

function DropzoneList({ dropzones }: { dropzones: LandingDropzone[] }) {
    return (
        <div class="DropzoneList dz-list">
            {[...dropzones]
                .sort((a, b) => a.name.localeCompare(b.name))
                .map((dz) => (
                    <p
                        class="mx-0 my-2 rounded-sm border border-border bg-surface-soft px-4 py-3"
                        key={dz.name}
                    >
                        <a class="text-xl" href={dropzoneHref(dz)}>
                            {dz.name}
                        </a>{" "}
                        {typeof dz.description === "function"
                            ? dz.description()
                            : dz.description}
                    </p>
                ))}
        </div>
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
            <p>{t("landing.complete")}</p>
            <DropzoneList dropzones={completeDropzones} />
            <p>{t("landing.partial")}</p>
            <DropzoneList dropzones={partialDropzones} />
        </>
    );
}
