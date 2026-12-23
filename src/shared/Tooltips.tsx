import "./Tooltips.css";

/** Render once; elements with data-tooltip use this shared popover. */
export function Tooltips() {
    return (
        <div
            class="Tooltips m-0 py-1 px-2 text-rem-0-75 font-medium"
            id="tooltip"
            role="tooltip"
            popover="manual"
            hidden
        >
            <span data-tooltip-text />
            <span class="tooltip-arrow" aria-hidden="true" />
        </div>
    );
}
