import { cx } from "#app/shared/cx.ts";
import "./Compass.css";
import { CheckboxField } from "#app/shared/FormFields.tsx";
import { ANIMATIONS_RUNNING } from "#app/state/animations.ts";
import { FromNow } from "#app/shared/FromNow.tsx";
import { Help } from "#app/shared/Help.tsx";
import { isNullish } from "#app/shared/values.ts";
import { t } from "#app/i18n/index.ts";
import { LANGUAGE } from "#app/i18n/language.ts";
import {
    hasValidAverageWindData,
    hasValidWindData,
} from "#app/weather/calculations.ts";
import {
    HOVERED_OBSERVATION,
    LATEST_OBSERVATION,
    OBSERVATIONS,
} from "#app/weather/state.ts";
import { signal } from "@preact/signals";
import {
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "preact/hooks";
import type { WeatherData } from "#app/weather/types.ts";
import type { RefObject } from "preact";

interface CompassWindSample {
    time: Date;
    gust: number;
    direction: number;
}

const COMPASS_ANIMATION_ENABLED = signal(
    localStorage.getItem("compass-animation") !== "false",
);

// Constants for needle length calculation
const MIN_NEEDLE_LENGTH = 30;
const MAX_NEEDLE_LENGTH = 170;
const STUDENT_LIMIT_LENGTH = 110;
const INSTRUCTOR_LIMIT_LENGTH = 150;
const STUDENT_WIND_SPEED = 8;
const INSTRUCTOR_WIND_SPEED = 11;
const MAX_WIND_SPEED = 11.9;
const COMPASS_BOUNCE_GUST = 12;
const COMPASS_SPIN_GUST = 14;
const LIMIT_COLOR = "var(--color-danger)";

/**
 * Linearly converts a value from one range to another range.
 * @param value The value to be converted, originally in the input range.
 * @param inMin The minimum value of the input range.
 * @param inMax The maximum value of the input range.
 * @param outMin The minimum value of the output range.
 * @param outMax The maximum value of the output range.
 * @returns The converted value in the output range.
 */
function convertRange(
    value: number,
    inMin: number,
    inMax: number,
    outMin: number,
    outMax: number,
): number {
    return ((value - inMin) / (inMax - inMin)) * (outMax - outMin) + outMin;
}

/**
 * Calculates the needle length based on wind gust speed
 * @param gust Wind gust speed in m/s
 * @returns Needle length in pixels
 */
function calculateNeedleLength(gust: number): number {
    if (gust == 0) {
        return MIN_NEEDLE_LENGTH;
    } else if (gust <= STUDENT_WIND_SPEED) {
        return Math.max(
            MIN_NEEDLE_LENGTH,
            convertRange(
                gust,
                0,
                STUDENT_WIND_SPEED,
                MIN_NEEDLE_LENGTH,
                STUDENT_LIMIT_LENGTH,
            ),
        );
    } else if (gust <= INSTRUCTOR_WIND_SPEED) {
        return convertRange(
            gust,
            STUDENT_WIND_SPEED,
            INSTRUCTOR_WIND_SPEED,
            STUDENT_LIMIT_LENGTH,
            INSTRUCTOR_LIMIT_LENGTH,
        );
    } else if (gust <= MAX_WIND_SPEED) {
        return convertRange(
            gust,
            INSTRUCTOR_WIND_SPEED,
            MAX_WIND_SPEED,
            INSTRUCTOR_LIMIT_LENGTH,
            MAX_NEEDLE_LENGTH,
        );
    } else {
        return MAX_NEEDLE_LENGTH;
    }
}

export function Compass({
    floating = false,
    id,
    showControls = true,
}: { floating?: boolean; id?: string; showControls?: boolean } = {}) {
    const animated = !floating && COMPASS_ANIMATION_ENABLED.value;
    const compassRef = useRef<HTMLDivElement>(null);
    const [running, setRunning] = useState(false);
    useEffect(() => {
        const compass = compassRef.current;
        if (!compass || floating) return;
        let visible = false;
        const update = () => setRunning(visible && !document.hidden);
        const observer = new IntersectionObserver(([entry]) => {
            visible = entry?.isIntersecting ?? false;
            update();
        });
        observer.observe(compass);
        document.addEventListener("visibilitychange", update);
        return () => {
            observer.disconnect();
            document.removeEventListener("visibilitychange", update);
        };
    }, [floating]);
    const active = running && ANIMATIONS_RUNNING.value;

    const circle = INSTRUCTOR_LIMIT_LENGTH;
    const studentCircle = STUDENT_LIMIT_LENGTH;
    const latestObservation = LATEST_OBSERVATION.value;
    const latestGust = latestObservation?.gust ?? 0;
    const bouncing = animated && latestGust >= COMPASS_BOUNCE_GUST;
    const spinning = animated && latestGust > COMPASS_SPIN_GUST;
    const observation = floating
        ? HOVERED_OBSERVATION.value
        : latestObservation;
    const history = getHistoryObservations();

    if (floating && !observation) {
        return null;
    }

    // prettier-ignore
    return <div ref={compassRef} id={id ?? (floating ? "hovered-compass" : "compass")} class={cx("Compass", ["compass", floating && "floating", animated && "animations-enabled", animated && active && "animations-running"].filter(Boolean).join(" "))}><svg class={[bouncing && "bouncing", spinning && "spinning"].filter(Boolean).join(" ")} viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">{/* Circle for compass outline */}<circle class="compass-outer-ring" cx="200" cy="200" r={circle} stroke={LIMIT_COLOR} stroke-width="10" fill="none" /><circle cx="200" cy="200" r={studentCircle} stroke="var(--color-warning)" stroke-width="10" fill="none" />{/* Directions Text */}<text x="200" y="40" class="font-bold font-monospace text-px-40" text-anchor="middle" fill="var(--color-text)">N</text><text x="20" y="210" class="font-bold font-monospace text-px-40" text-anchor="middle" fill="var(--color-text)">W</text><text x="200" y="390" class="font-bold font-monospace text-px-40" text-anchor="middle" fill="var(--color-text)">S</text><text x="380" y="210" class="font-bold font-monospace text-px-40" text-anchor="middle" fill="var(--color-text)">E</text>{LANGUAGE.value === "fi" && <g class="compass-intercardinal"><text class="font-monospace text-px-12" x="327" y="73">koillinen</text><text class="font-monospace text-px-12" x="327" y="327">kaakko</text><text class="font-monospace text-px-12" x="73" y="327">lounas</text><text class="font-monospace text-px-12" x="73" y="73">luode</text></g>}<HistoryNeedles observations={history} /><GustNeedle observation={observation} history={floating} animation={animated ? history : undefined} paused={!active} /><text x="200" y="170" text-anchor="middle" fill="var(--color-text)" class="compass-observations-gust text-px-24 font-bold">{observation ? (observation.gust ?? "-") + " m/s" : ""}</text><text x="200" y="240" text-anchor="middle" fill="var(--color-text)" class="compass-observations-speed text-px-20">{observation ? observation.speed + " m/s" : ""}</text></svg>{!floating && showControls && <div class="compass-controls mt-3"><CheckboxField class="compass-animation-toggle text-rem-0-8" label={t("compass.animation")} checked={animated} onCheckedChange={(enabled) => {
                        COMPASS_ANIMATION_ENABLED.value = enabled;
                        localStorage.setItem("compass-animation", String(enabled));
                    }} /><div class="summary-time text-rem-0-85">{observation && <FromNow date={observation.time} />}</div><Help><CompassHelp /></Help></div>}</div>;
}

function CompassHelp() {
    return (
        <div class="CompassHelp">
            <p>{t("compass.help")}</p>
            <ul class="compass-legend p-0 my-3">
                <li>
                    <span
                        class="compass-legend-swatch compass-legend-success"
                        aria-hidden="true"
                    />
                    {t("compass.legendSuccess")}
                </li>
                <li>
                    <span
                        class="compass-legend-swatch compass-legend-warning"
                        aria-hidden="true"
                    />
                    {t("compass.legendWarning")}
                </li>
                <li>
                    <span
                        class="compass-legend-swatch compass-legend-danger"
                        aria-hidden="true"
                    />
                    {t("compass.legendDanger")}
                </li>
            </ul>
            <p>{t("compass.helpAnimation")}</p>
        </div>
    );
}

function NeedlePolygon(props: {
    direction: number;
    gust: number;
    color: string;
    animation?: CompassWindSample[];
    paused?: boolean;
}) {
    const frames = props.animation ?? [];
    // Weather signals can rerender the compass with an equivalent history.
    // Keep its timeline and playback position until the readings change.
    const animationKey = JSON.stringify(frames);
    const timeline = useMemo(() => needleKeyframes(frames), [animationKey]);
    const polygonRef = useRef<SVGPolygonElement>(null);
    const animationsRef: RefObject<Animation[]> = useRef([]);
    useLayoutEffect(() => {
        const polygon = polygonRef.current;
        if (!polygon || !timeline) return;
        const options = { duration: 3000, iterations: Infinity };
        const animations = [
            polygon.animate(timeline.transforms, options),
            polygon.animate(timeline.colors, options),
        ];
        animationsRef.current = animations;
        return () => {
            animations.forEach((animation) => animation.cancel());
            animationsRef.current = [];
        };
    }, [timeline]);
    useLayoutEffect(() => {
        for (const animation of animationsRef.current ?? []) {
            if (props.paused) animation.pause();
            else animation.play();
        }
    }, [props.paused, timeline]);

    return (
        <polygon
            ref={polygonRef}
            class={timeline ? "animated" : ""}
            points={
                timeline
                    ? polygonPoints(MIN_NEEDLE_LENGTH)
                    : needlePoints(props.gust)
            }
            fill={props.color}
            transform={`rotate(${props.direction - 180}, 200, 200)`}
        />
    );
}

function needleKeyframes(frames: CompassWindSample[]) {
    const first = frames[0];
    const last = frames.at(-1);
    const span = first && last ? last.time.getTime() - first.time.getTime() : 0;
    if (!first || frames.length < 2 || span <= 0) return null;
    let angle = first.direction - 180;
    const rotations = frames.map((frame) => {
        // Take the shortest path, including when the direction crosses north.
        angle +=
            ((((frame.direction - 180 - angle + 540) % 360) + 360) % 360) - 180;
        return angle;
    });
    const lengths = frames.map((frame) => calculateNeedleLength(frame.gust));
    const times = frames.map(
        (frame) => ((frame.time.getTime() - first.time.getTime()) / span) * 0.5,
    );
    // Retrace every reading so the loop never shortcuts back to the start.
    for (let index = frames.length - 2; index >= 0; index--) {
        rotations.push(rotations[index] ?? angle);
        lengths.push(lengths[index] ?? MIN_NEEDLE_LENGTH);
        times.push(1 - (times[index] ?? 0));
    }
    const bouncedRotations = bounceKeyframes(rotations, times);
    const bouncedLengths = bounceKeyframes(lengths, times);
    const colors = needleColorKeyframes(
        bouncedLengths.values,
        bouncedLengths.times,
    );
    return {
        // Scaling a fixed polygon keeps its base and tip widths unchanged,
        // while moving its tip exactly as the previous geometry animation did.
        transforms: bouncedRotations.values.map((rotation, index) => ({
            transform: `rotate(${rotation}deg) scaleY(${(bouncedLengths.values[index] ?? MIN_NEEDLE_LENGTH) / MIN_NEEDLE_LENGTH})`,
            offset: bouncedRotations.times[index],
            easing: "cubic-bezier(0.2, 0, 0.2, 1)",
        })),
        colors: colors.values.map((fill, index) => ({
            fill,
            offset: colors.times[index],
            easing: "steps(1, end)",
        })),
    };
}

/** Add a small overshoot and recoil, settling at each actual observation. */
function bounceKeyframes(values: number[], times: number[]) {
    const bounced = { values: values.slice(0, 1), times: times.slice(0, 1) };
    for (let index = 1; index < values.length; index++) {
        const start = values[index - 1] ?? 0;
        const end = values[index] ?? start;
        const startTime = times[index - 1] ?? 0;
        const endTime = times[index] ?? startTime;
        const delta = end - start;
        bounced.values.push(end + delta * 0.12, end - delta * 0.03, end);
        bounced.times.push(
            startTime + (endTime - startTime) * 0.65,
            startTime + (endTime - startTime) * 0.85,
            endTime,
        );
    }
    return bounced;
}

function needleColor(length: number) {
    if (length >= INSTRUCTOR_LIMIT_LENGTH) return LIMIT_COLOR;
    if (length >= STUDENT_LIMIT_LENGTH) return "var(--color-warning)";
    return "var(--color-success)";
}

/** Find the time at which the needle's "0.2 0 0.2 1" spline reaches a value. */
function needleAnimationTime(progress: number) {
    let low = 0;
    let high = 1;
    for (let index = 0; index < 30; index++) {
        const t = (low + high) / 2;
        const value = t * t * (3 - 2 * t);
        if (value < progress) low = t;
        else high = t;
    }
    const t = (low + high) / 2;
    return 0.6 * t * (1 - t) + t * t * t;
}

/**
 * Change color only when crossing a limit, including during overshoot and
 * recoil. Threshold times follow the same eased timeline as the length.
 */
function needleColorKeyframes(lengths: number[], times: number[]) {
    const colors = {
        values: lengths.slice(0, 1).map(needleColor),
        times: times.slice(0, 1),
    };
    for (let index = 1; index < lengths.length; index++) {
        const start = lengths[index - 1] ?? 0;
        const end = lengths[index] ?? start;
        const startTime = times[index - 1] ?? 0;
        const endTime = times[index] ?? startTime;
        const crossings = [STUDENT_LIMIT_LENGTH, INSTRUCTOR_LIMIT_LENGTH]
            .filter(
                (length) =>
                    length > Math.min(start, end) &&
                    length < Math.max(start, end),
            )
            .sort((a, b) => (end > start ? a - b : b - a));
        const boundaries = [start, ...crossings, end];
        for (let boundary = 0; boundary < boundaries.length - 1; boundary++) {
            const length = boundaries[boundary] ?? start;
            const next = boundaries[boundary + 1] ?? end;
            const color = needleColor((length + next) / 2);
            if (color === colors.values.at(-1)) continue;
            const progress =
                end === start ? 0 : (length - start) / (end - start);
            colors.values.push(color);
            colors.times.push(
                startTime +
                    (endTime - startTime) * needleAnimationTime(progress),
            );
        }
    }
    colors.values.push(needleColor(lengths.at(-1) ?? 0));
    colors.times.push(times.at(-1) ?? 1);
    return colors;
}

function needlePoints(gust: number) {
    return polygonPoints(calculateNeedleLength(gust));
}

function polygonPoints(length: number) {
    return `190,${200 - length} 210,${200 - length} 220,200 180,200`;
}

function GustNeedle({
    observation: obs,
    history,
    animation,
    paused,
}: {
    observation: WeatherData | undefined;
    history: boolean;
    animation?: CompassWindSample[];
    paused?: boolean;
}) {
    // When using metar based observations, gust might not be available.
    // Fall back to speed in that case.
    const gust = obs?.gust ?? obs?.speed;

    if (isNullish(gust) || isNullish(obs?.direction)) {
        return null;
    }

    if (!hasValidAverageWindData(obs)) {
        return null;
    }

    return (
        <g class={`gust-needle ${history ? "historic" : ""}`}>
            <NeedlePolygon
                gust={gust}
                direction={obs.direction}
                color={needleColor(calculateNeedleLength(gust))}
                animation={animation}
                paused={paused}
            />
            {/* Center Point */}
            <circle cx="200" cy="200" r="10" fill="var(--color-text)" />
        </g>
    );
}

function getHistoryObservations(): CompassWindSample[] {
    return OBSERVATIONS.value
        .flatMap((obs) => {
            if (isNullish(obs.gust) || isNullish(obs.direction)) {
                return [];
            }

            if (!hasValidWindData(obs)) {
                return [];
            }

            const age = Date.now() - obs.time.getTime();
            if (age < 0 || age > 3600000) {
                return [];
            }

            return {
                time: obs.time,
                gust: obs.gust,
                direction: obs.direction,
            };
        })
        .sort((a, b) => a.time.getTime() - b.time.getTime());
}

function HistoryNeedles({
    observations,
}: {
    observations: CompassWindSample[];
}) {
    return (
        <g>
            {observations.map((obs) => (
                <NeedlePolygon
                    direction={obs.direction}
                    gust={obs.gust}
                    color="var(--color-compass-history)"
                />
            ))}
        </g>
    );
}
