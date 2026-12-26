import { cn } from "#app/shared/cn.ts";
import { t } from "#app/i18n/index.ts";

interface DataSourceProps {
    sources: Array<string | null | undefined>;
    class?: string;
}

export function DataSource({ sources, class: className }: DataSourceProps) {
    const unique = sources.filter(
        (source, index) => source && sources.indexOf(source) === index,
    );
    if (!unique.length) {
        return null;
    }

    return (
        <small
            class={cn(
                "DataSource source-note block text-xs font-normal text-muted italic",
                className,
            )}
        >
            {t("common.source")}: {unique.join(", ")}
        </small>
    );
}
