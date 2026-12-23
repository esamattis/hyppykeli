import { cn } from "#app/shared/cn.ts";
import { t } from "#app/i18n/index.ts";
import type { ComponentChildren } from "preact";

interface DataSourceProps {
    sources?: Array<string | null | undefined>;
    children?: ComponentChildren;
    class?: string;
    plural?: boolean;
}

export function DataSource({
    sources = [],
    children,
    class: className,
    plural = false,
}: DataSourceProps) {
    const unique = sources.filter(
        (source, index) => source && sources.indexOf(source) === index,
    );
    if (!unique.length && !children) {
        return null;
    }

    return (
        <small
            class={cn(
                "DataSource source-note block text-xs font-normal text-muted italic",
                className,
            )}
        >
            {t(plural ? "common.sources" : "common.source")}:{" "}
            {children ?? unique.join(", ")}
        </small>
    );
}
