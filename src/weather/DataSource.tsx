import "./DataSource.css";
import { t } from "#app/i18n/index.ts";
import type { ComponentChildren } from "preact";

interface DataSourceProps {
    sources?: Array<string | null | undefined>;
    children?: ComponentChildren;
    plural?: boolean;
}

export function DataSource({
    sources = [],
    children,
    plural = false,
}: DataSourceProps) {
    const unique = sources.filter(
        (source, index) => source && sources.indexOf(source) === index,
    );
    if (!unique.length && !children) {
        return null;
    }

    return (
        <small class="DataSource source-note text-rem-0-7 font-normal italic">
            {t(plural ? "common.sources" : "common.source")}:{" "}
            {children ?? unique.join(", ")}
        </small>
    );
}
