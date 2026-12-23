import type { MapWindMotion } from "#app/map/windMotion.ts";

const MARGIN = 6;

/**
 * Share one rasterized sprite across particles, rebuilding it only when the wind
 * changes or the canvas resolution changes.
 */
export function createWindSprite(color: string) {
    const sprite = document.createElement("canvas");
    const spriteContext = sprite.getContext("2d");
    if (!spriteContext) {
        return null;
    }

    let spriteMotion: MapWindMotion | null = null;
    let headX = 0;
    let headY = 0;

    return {
        isRendered: (motion: MapWindMotion) => spriteMotion === motion,

        render(motion: MapWindMotion, ratio: number, lineWidth: number) {
            spriteMotion = motion;
            const spriteWidth = Math.abs(motion.x * motion.length) + MARGIN * 2;

            const spriteHeight =
                Math.abs(motion.y * motion.length) + MARGIN * 2;

            headX = MARGIN + Math.max(0, motion.x * motion.length);
            headY = MARGIN + Math.max(0, motion.y * motion.length);
            sprite.width = Math.ceil(spriteWidth * ratio);
            sprite.height = Math.ceil(spriteHeight * ratio);
            spriteContext.setTransform(ratio, 0, 0, ratio, 0, 0);
            const tailX = headX - motion.x * motion.length;
            const tailY = headY - motion.y * motion.length;

            const gradient = spriteContext.createLinearGradient(
                tailX,
                tailY,
                headX,
                headY,
            );

            gradient.addColorStop(0, `rgb(from ${color} r g b / 0)`);
            gradient.addColorStop(1, color);
            spriteContext.strokeStyle = gradient;
            spriteContext.lineWidth = lineWidth;
            spriteContext.lineCap = "round";
            spriteContext.beginPath();
            spriteContext.moveTo(tailX, tailY);
            spriteContext.lineTo(headX, headY);
            spriteContext.stroke();
        },

        /** Draw the sprite with its head at the particle position. */
        drawAt(
            context: CanvasRenderingContext2D,
            x: number,
            y: number,
            ratio: number,
        ) {
            context.drawImage(
                sprite,
                x - headX,
                y - headY,
                sprite.width / ratio,
                sprite.height / ratio,
            );
        },
    };
}

export type WindSprite = NonNullable<ReturnType<typeof createWindSprite>>;
