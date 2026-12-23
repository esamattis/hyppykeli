import type { ComponentChildren } from "preact";

export function FormSection({
    id,
    title,
    children,
}: {
    /** Prefix of the heading id. */
    id: string;
    title: string;
    children?: ComponentChildren;
}) {
    const headingId = `${id}-heading`;

    return (
        <section
            class="form-section mb-4 rounded-xl border border-border bg-surface-soft p-5"
            aria-labelledby={headingId}
        >
            <h3
                id={headingId}
                class="section-heading mt-0 mb-4 text-base font-semibold text-primary"
            >
                {title}
            </h3>
            {children}
        </section>
    );
}
