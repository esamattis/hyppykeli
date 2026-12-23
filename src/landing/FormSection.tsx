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
        <section class="form-section p-5 mb-4" aria-labelledby={headingId}>
            <h3
                id={headingId}
                class="section-heading text-rem-1 font-semibold mt-0 mb-4"
            >
                {title}
            </h3>
            {children}
        </section>
    );
}
