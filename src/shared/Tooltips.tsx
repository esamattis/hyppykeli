/** Render once; elements with data-tooltip use this shared popover. */
export function Tooltips() {
    return (
        <div
            class="Tooltips group/tooltip pointer-events-none fixed inset-auto m-0 max-w-[min(320px,calc(100vw-16px))] overflow-visible rounded-sm border-0 bg-text px-2 py-1 text-xs leading-[1.4] font-medium text-surface shadow-floating"
            id="tooltip"
            role="tooltip"
            popover="manual"
            hidden
        >
            <span class="whitespace-pre-line" data-tooltip-text />
            <span
                class="tooltip-arrow absolute top-full -translate-x-1/2 border-4 border-b-0 border-transparent border-t-text group-data-below/tooltip:top-auto group-data-below/tooltip:bottom-full group-data-below/tooltip:border-t-0 group-data-below/tooltip:border-b-4 group-data-below/tooltip:border-b-text"
                aria-hidden="true"
            />
        </div>
    );
}
