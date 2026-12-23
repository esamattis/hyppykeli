import { WindParticleField } from "#app/map/windParticles.ts";
import { createWindTransition } from "#app/map/windMotion.ts";
import { createWindSprite } from "#app/map/windSprite.ts";
import { ANIMATIONS_RUNNING } from "#app/state/animations.ts";
import { getTheme } from "#app/styles/tokens.ts";
import type { MapWindMotion } from "#app/map/windMotion.ts";
import type { WindSprite } from "#app/map/windSprite.ts";

/**
 * Animate wind particles on the canvas while it is visible. `targetMotion` is
 * read on every frame; call `update` to redraw after changing it.
 */
export function startWindAnimation(
    canvas: HTMLCanvasElement,
    targetMotion: { readonly current: MapWindMotion | null },
) {
    const context = canvas.getContext("2d");
    if (!context) {
        return null;
    }

    const transition = createWindTransition(targetMotion.current);
    const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia("(min-width: 900px)");
    const theme = getTheme(canvas);
    const sprite = createWindSprite(theme.mapWind);
    if (!sprite) {
        return null;
    }

    const field = new WindParticleField();
    let size = { width: 0, height: 0, ratio: 1 };
    let visible = false;

    const renderSprite = () => {
        const motion = transition.current();
        if (motion) {
            sprite.render(motion, size.ratio, desktop.matches ? 2.5 : 1.5);
        }
    };

    const draw = (elapsed: number) => {
        context.clearRect(0, 0, size.width, size.height);

        const motion = transition.advance(
            targetMotion.current,
            elapsed,
            reducedMotion.matches,
        );

        if (!motion || size.width <= 0 || size.height <= 0) {
            return;
        }

        if (!sprite.isRendered(motion)) {
            renderSprite();
        }

        const travel = motion.pixelsPerSecond * elapsed;
        field.update(elapsed, motion.x * travel, motion.y * travel);
        drawParticles(context, field, sprite, size.ratio);
    };

    const loop = createFrameLoop(draw, {
        canDraw: () => visible && !document.hidden && ANIMATIONS_RUNNING.value,
        canAnimate: () => !reducedMotion.matches,
    });

    const updateParticleWidth = () => {
        renderSprite();
        loop.restart();
    };

    const resize = new ResizeObserver(() => {
        size = resizeCanvas(canvas, context);
        renderSprite();
        field.resize(size.width, size.height);
        loop.restart();
    });

    const visibility = new IntersectionObserver(([entry]) => {
        visible = entry?.isIntersecting ?? false;
        loop.restart();
    });

    resize.observe(canvas);
    visibility.observe(canvas);
    reducedMotion.addEventListener("change", loop.restart);
    desktop.addEventListener("change", updateParticleWidth);
    document.addEventListener("visibilitychange", loop.restart);
    const unsubscribe = ANIMATIONS_RUNNING.subscribe(loop.restart);

    return {
        update: loop.restart,
        stop() {
            unsubscribe();
            loop.cancel();
            resize.disconnect();
            visibility.disconnect();
            reducedMotion.removeEventListener("change", loop.restart);
            desktop.removeEventListener("change", updateParticleWidth);
            document.removeEventListener("visibilitychange", loop.restart);
        },
    };
}

function createFrameLoop(
    draw: (elapsed: number) => void,
    conditions: { canDraw: () => boolean; canAnimate: () => boolean },
) {
    let frame = 0;
    let lastTime = 0;

    const animate = (time: number) => {
        const elapsed = lastTime
            ? Math.min((time - lastTime) / 1000, 0.064)
            : 0;

        lastTime = time;
        draw(elapsed);
        frame = requestAnimationFrame(animate);
    };

    const cancel = () => cancelAnimationFrame(frame);

    /** Draw a still frame and, when allowed, resume animating. */
    const restart = () => {
        cancel();
        lastTime = 0;
        if (!conditions.canDraw()) {
            return;
        }

        draw(0);
        if (conditions.canAnimate()) {
            frame = requestAnimationFrame(animate);
        }
    };

    return { restart, cancel };
}

/** Match the canvas resolution to its size on screen. */
function resizeCanvas(
    canvas: HTMLCanvasElement,
    context: CanvasRenderingContext2D,
) {
    const { width, height } = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    return { width, height, ratio };
}

function drawParticles(
    context: CanvasRenderingContext2D,
    field: WindParticleField,
    sprite: WindSprite,
    ratio: number,
) {
    for (const particle of field.particles) {
        if (particle.age < 0) {
            continue;
        }

        const opacity = Math.sin((Math.PI * particle.age) / particle.lifetime);
        context.globalAlpha = opacity;
        sprite.drawAt(context, particle.x, particle.y, ratio);
    }

    context.globalAlpha = 1;
}
