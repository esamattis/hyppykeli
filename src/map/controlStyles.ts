/** The box around the controls that float over the map. */
export const CONTROL_BOX =
    "rounded-sm border border-border bg-map-control shadow-floating";

/** A single button floating over the map. */
export const MAP_CONTROL = `${CONTROL_BOX} hover:bg-map-control-hover`;

/** Opaque controls on a wide map, where they cover little of it. */
export const WIDE_MAP_CONTROLS =
    "@min-[900px]/dropzone-map:[--color-map-control-hover:var(--color-surface-hover)] @min-[900px]/dropzone-map:[--color-map-control:var(--color-surface)]";
