import { useState } from "preact/hooks";

/** Direction mode, in which dragging the map rotates the jump run. */
export function useDirectionMode() {
    const [placingDirection, setPlacingDirection] = useState(false);

    return {
        placingDirection,
        leaveDirectionMode: () => setPlacingDirection(false),
        toggleDirectionMode: () => setPlacingDirection((active) => !active),
    };
}
