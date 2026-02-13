import type { SpiritFrame, SpiritPosition } from "@/types/Spirit";

let frameCount = 0;
let currentFrameIndex = 0;
const ANIMATION_SPEED = 5;

export const shootArrow = (
    ctx: CanvasRenderingContext2D | null,
    angelSpirit: HTMLImageElement,
    position: SpiritPosition,
    spiritFrames: SpiritFrame[],
    scale: number = 1
) => {
    const frame = spiritFrames[currentFrameIndex];

    if (frame && angelSpirit) {
        const positionDx = position.DX - ((frame.SW / 2) * scale);
        const positionDy = position.DY - ((frame?.SH / 2) * scale);

        ctx?.drawImage(
            angelSpirit,
            frame.SX, frame.SY, frame.SW, frame.SH,
            positionDx, positionDy, frame.SW * scale, frame.SH * scale
        );
    }

    frameCount++;
    if (frameCount >= ANIMATION_SPEED) {
        frameCount = 0;
        currentFrameIndex = (currentFrameIndex + 1) % spiritFrames.length;
    }
}