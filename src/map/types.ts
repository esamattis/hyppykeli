export interface MapWindLevel {
    label: string;
    speed: number | null;
    direction: number | null;
}

export interface SelectableMapWindLevel extends MapWindLevel {
    altitudeTooltip?: string;
    id: string;
}

export interface MapAltitudeWindLevel
    extends SelectableMapWindLevel, FreefallWindLevel {}

/** Wind at a height above the dropzone; all that drift calculations need. */
export interface WindAtHeight extends Omit<MapWindLevel, "label"> {
    height: number;
}

export interface FreefallWindLevel extends MapWindLevel, WindAtHeight {}

export interface WindVector {
    east: number;
    north: number;
}

export interface JumpRunVelocity {
    air: WindVector;
    ground: WindVector;
}

export interface FreefallDriftPoint extends WindVector {
    height: number;
}

export interface JumpRunJumper {
    speedKmh: number;
    openingHeight: number;
}

export type JumpRunPlacement = "opening" | "center" | "landing";

export interface JumpRunSettings {
    exitHeight: number;
    direction: number;
    speedKmh: number;
    separationSeconds: number;
    wingsuitGlideRatio: number;
    wingsuitDescentRateMps: number;
    canopyGlideRatio: number;
    canopyDescentRateMps: number;
}

export interface CanopyReachArea extends WindVector {
    radius: number;
}

export interface JumpRunCalculation {
    velocity: JumpRunVelocity | null;
    drift: (jumper: JumpRunJumper) => FreefallDriftPoint[] | null;
}
