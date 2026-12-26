import { jumpRunCoordinates } from "#app/map/freefall.ts";
import {
    openingTargetForRun,
    startForOpeningTarget,
    startForRunCenter,
} from "#app/map/jumpRun.ts";
import { toRadians } from "#app/shared/angles.ts";
import { latLng, point } from "leaflet";
import { useRef } from "preact/hooks";
import type { JumpRunDirectionGesture } from "#app/map/directionGesture.ts";
import type {
    JumpRunCalculation,
    JumpRunSettings,
    WindAtHeight,
} from "#app/map/types.ts";
import type { JumpRunState } from "#app/map/useJumpRunState.ts";
import type { OpeningTarget } from "#app/map/useOpeningTarget.ts";
import type { LatLngLiteral, Map as LeafletMap, Point } from "leaflet";
import type { RefObject } from "preact";

/** A drag starting near the pivot needs a stable rotation radius. */
const MINIMUM_DRAG_RADIUS_PIXELS = 40;

interface JumpRunDirectionOptions {
    state: JumpRunState;
    leafletRef: RefObject<LeafletMap | null>;
    calculation: JumpRunCalculation;
    calculateJumpRun: (
        winds: WindAtHeight[],
        settings: JumpRunSettings,
    ) => JumpRunCalculation;
    freefallWinds: WindAtHeight[];
    openingTarget: OpeningTarget;
}

/** Rotating the run by dragging on the map or by editing its settings. */
export function useJumpRunDirection({
    state,
    leafletRef,
    calculation,
    calculateJumpRun,
    freefallWinds,
    openingTarget,
}: JumpRunDirectionOptions) {
    const {
        jumpRunStart,
        jumpRunSettings,
        setJumpRunSettings,
        jumpers,
        disableAutomaticJumpRun,
    } = state;

    const {
        openingKey,
        currentOpeningTarget,
        retainOpeningTarget,
        savePositionedRun,
    } = openingTarget;

    const directionCenterRef = useRef<LatLngLiteral>(null);
    const directionCenterKeyRef = useRef("");

    /** The middle of the exit sequence, which rotation pivots around. */
    const rotationCenter = (start: LatLngLiteral) => {
        const { velocity } = calculation;
        if (velocity) {
            return latLng(
                jumpRunCoordinates(
                    start,
                    jumpRunSettings,
                    (jumpers.length - 1) / 2,
                    velocity.ground,
                ),
            );
        }

        const key = openingKey(start, jumpRunSettings, jumpers);
        return directionCenterKeyRef.current === key
            ? directionCenterRef.current
            : null;
    };

    const beginDirectionDrag = (
        pointer: Point,
    ): JumpRunDirectionGesture | null => {
        const map = leafletRef.current;
        if (!map || !jumpRunStart || !jumpers.length) {
            return null;
        }

        const center = rotationCenter(jumpRunStart);
        if (!center) {
            return null;
        }

        const bounds = map.getContainer().getBoundingClientRect();

        let offset = pointer
            .subtract(point(bounds.left, bounds.top))
            .subtract(map.latLngToContainerPoint(center));
        if (offset.distanceTo(point(0, 0)) < MINIMUM_DRAG_RADIUS_PIXELS) {
            const radians = toRadians(jumpRunSettings.direction);
            offset = point(
                Math.sin(radians) * MINIMUM_DRAG_RADIUS_PIXELS,
                -Math.cos(radians) * MINIMUM_DRAG_RADIUS_PIXELS,
            );
        }

        return { direction: jumpRunSettings.direction, offset, center };
    };

    const aimJumpRunAt = (direction: number, center: LatLngLiteral) => {
        if (!Number.isFinite(direction)) {
            return;
        }

        disableAutomaticJumpRun();
        const settings = { ...jumpRunSettings, direction };
        const aimed = calculateJumpRun(freefallWinds, settings);
        // Keep the gesture's exit-sequence center fixed even when the new
        // heading changes ground speed, or passes through an infeasible track.
        const start = startForRunCenter(center, settings, jumpers, aimed);

        const opening =
            start && openingTargetForRun(start, settings, jumpers, aimed);

        // Retain the center so another drag can recover after releasing on
        // an infeasible heading, until a different edit or wind update occurs.
        directionCenterRef.current = center;

        directionCenterKeyRef.current = openingKey(
            start ?? jumpRunStart,
            settings,
            jumpers,
        );
        if (start && opening) {
            savePositionedRun(opening, start, settings, jumpers);
        } else {
            setJumpRunSettings(settings);
        }
    };

    const applyJumpRunSettings = (next: JumpRunSettings) => {
        disableAutomaticJumpRun();
        if (
            next.direction === jumpRunSettings.direction ||
            !jumpRunStart ||
            !jumpers.length
        ) {
            setJumpRunSettings(next);
            return;
        }

        // Canopy drift is independent of heading. Keeping the middle opening
        // fixed also keeps the middle predicted landing fixed as winds and
        // jumper profiles stay the same. Recalculate freefall for the new track.
        const pivot = currentOpeningTarget();

        const start = pivot
            ? startForOpeningTarget(
                  pivot,
                  next,
                  jumpers,
                  calculateJumpRun(freefallWinds, next),
              )
            : null;
        if (!start) {
            // There is no opening to derive for an infeasible heading. Retain
            // the last target so returning to a feasible heading can recover.
            retainOpeningTarget(jumpRunStart, next, jumpers);
            setJumpRunSettings(next);
            return;
        }

        if (pivot) {
            savePositionedRun(pivot, start, next, jumpers);
        }
    };

    return { beginDirectionDrag, aimJumpRunAt, applyJumpRunSettings };
}
