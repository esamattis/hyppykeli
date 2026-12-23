import "./MapWindOverlay.css";
import { startWindAnimation } from "#app/map/windAnimation.ts";
import { getMapWindMotion } from "#app/map/windMotion.ts";
import { useEffect, useRef } from "preact/hooks";
import type { MapWindLevel } from "#app/map/types.ts";

export function MapWindOverlay({
    wind,
    satellite,
}: {
    wind: MapWindLevel;
    satellite: boolean;
}) {
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const targetMotion = useRef(getMapWindMotion(wind));
    const updateWind = useRef<(() => void) | null>(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) {
            return;
        }

        const animation = startWindAnimation(canvas, targetMotion);
        if (!animation) {
            return;
        }

        updateWind.current = animation.update;
        return () => {
            updateWind.current = null;
            animation.stop();
        };
    }, [satellite]);

    useEffect(() => {
        targetMotion.current = getMapWindMotion(wind);
        updateWind.current?.();
    }, [wind.speed, wind.direction]);

    return (
        <div class="MapWindOverlay map-wind-overlay" aria-hidden="true">
            <canvas ref={canvasRef} />
        </div>
    );
}
