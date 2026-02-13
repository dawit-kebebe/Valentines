<template>
    <img :src="AngelSpirit" class="hidden" ref="angelSpirit" />
    <img :src="ArrowSpirit" class="hidden" ref="arrowSpirit" />
    <img :src="HeartSpirit" class="hidden" ref="heartSpirit" />

    <div class="w-auto h-20 flex flex-col items-center text-lg justify-center fixed top-10 right-10 text-pink-600">
        <p>
            Score: {{ score }}
        </p>
        <p>
            Time: {{ timeLeft }}
        </p>
    </div>

    <div v-if="isGameOver"
        class="flex items-center max-w-xl h-60 w-full px-8 shadow-lg rounded-2xl border-3 border-pink-600 fixed top-1/2 left-1/2 -translate-1/2 text-red-900 text-center text-3xl font-bold">
        <h1>The Game is over, {{ score }} hearts fallen in love!</h1>
    </div>

    <game-canvas :on-start="onStart" :on-update="onUpdate" :on-destroy="onDestroy" />
    <div ref="joystickContainer"
        class="fixed bottom-2 left-2 w-40 h-40 rounded-full bg-pink-500/20 border-2 border-pink-300 backdrop-blur-sm touch-none"
        @mousedown="isJoystickDragging = true" @touchstart="isJoystickDragging = true" @mousemove="handleJoystickMove"
        @touchmove="handleJoystickMove" @mouseup="stopJoystick" @touchend="stopJoystick" @mouseleave="stopJoystick">
        <div class="w-12 h-12 bg-pink-600 rounded-full absolute transition-transform duration-75" :style="{
            left: 'calc(50% - 1.5rem)',
            top: 'calc(50% - 1.5rem)',
            transform: `translate(${joystickPos.x}px, ${joystickPos.y}px)`
        }"></div>
    </div>

    <choice-button class="fixed bottom-10 right-10 " @click="handleShootArrow">
        <v-icon name="gi-arrowhead" class="w-20 h-20 rotate-180 text-pink-600" />
    </choice-button>
</template>
<script setup lang="ts">
import GameCanvas from '@/blocks/GameCanvas.vue';
import AngelSpirit from '@/assets/angel-spirit.png';
import ArrowSpirit from '@/assets/arrow.png';
import HeartSpirit from '@/assets/heart.png';

import { onMounted, onUnmounted, ref } from 'vue';
import type { SpiritFrame, SpiritPosition } from '@/types/Spirit';
import ChoiceButton from '@/components/ChoiceButton.vue';
import type { Arrow } from '@/types/Arrow';
import type { Heart } from '@/types/Heart';
import type { Particle } from '@/types/Particles';

const hearts = ref<Heart[]>([]);
const arrowProjectiles = ref<Arrow[]>([])
const particles = ref<Particle[]>([]);

const isArrowShooting = ref(false);
const angelPos = ref({ x: 0, y: 0 });
const angelRotation = ref(0);

const score = ref(0);
const timeLeft = ref(90);
const isGameOver = ref(false);
const timerId = ref(0);

const angelSpirit = ref<HTMLImageElement | null>(null);
const arrowSpirit = ref<HTMLImageElement | null>(null);
const heartSpirit = ref<HTMLImageElement | null>(null);

const spiritFrames: SpiritFrame[] = [
    {
        SX: 0,
        SY: 0,
        SW: 64,
        SH: 64,
    },
    {
        SX: 64,
        SY: 0,
        SW: 64,
        SH: 64
    },
    {
        SX: 128,
        SY: 0,
        SW: 64,
        SH: 64
    },
    {
        SX: 192,
        SY: 0,
        SW: 64,
        SH: 64
    },
    {
        SX: 256,
        SY: 0,
        SW: 64,
        SH: 64
    },
    {
        SX: 320,
        SY: 0,
        SW: 64,
        SH: 64
    },
]

const joystickContainer = ref<HTMLDivElement | null>(null);
const joystickPos = ref({ x: 0, y: 0 });
const joystickCenter = { x: 75, y: 75 };
const joystickMaxRadius = 50;
const isJoystickDragging = ref(false);

let frameCount = 0;
let currentFrameIndex = 0;
const ANIMATION_SPEED = 5;

const velocity = { x: 0, y: 0 };
const friction = 0.08;
const acceleration = 2;

const GRAVITY = 0.2;

function handleJoystickMove(e: TouchEvent | MouseEvent) {
    if (!isJoystickDragging.value || !joystickContainer.value || !e) return;

    const rect = joystickContainer.value.getBoundingClientRect();
    const clientX = 'touches' in e && e.touches && e.touches[0]
        ? e.touches[0].clientX
        : (e as MouseEvent).clientX;
    const clientY = 'touches' in e && e.touches && e.touches[0]
        ? e.touches[0].clientY
        : (e as MouseEvent).clientY;

    let dx = clientX - rect.left - joystickCenter.x;
    let dy = clientY - rect.top - joystickCenter.y;

    const distance = Math.sqrt(dx * dx + dy * dy);
    if (distance > joystickMaxRadius) {
        dx *= joystickMaxRadius / distance;
        dy *= joystickMaxRadius / distance;
    }

    joystickPos.value = { x: dx, y: dy };

    angelRotation.value = Math.atan2(dy, dx) * (180 / Math.PI);
}

function stopJoystick() {
    isJoystickDragging.value = false;
    joystickPos.value = { x: 0, y: 0 }; // CRITICAL: This stops the movement
}

function spawnArrow(x: number, y: number, angleRadians: number) {
    const speed = 12; // Initial force/velocity

    arrowProjectiles.value.push({
        currentX: x,
        currentY: y,
        velocityX: Math.cos(angleRadians) * speed,
        velocityY: Math.sin(angleRadians) * speed,
        rotation: angleRadians
    });
}

function handleShootArrow() {
    if (isArrowShooting.value) return;
    isArrowShooting.value = true;
}

function drawShootArrow(
    ctx: CanvasRenderingContext2D | null,
    angelSpirit: HTMLImageElement,
    position: SpiritPosition,
    spiritFrames: SpiritFrame[],
    scale: number = 1
) {
    const frame = spiritFrames[currentFrameIndex];

    // 1. Draw the current frame of the shooting sequence
    if (frame && angelSpirit && ctx) {
        const sW = frame.SW * scale;
        const sH = frame.SH * scale;

        ctx.save();
        ctx.translate(position.DX, position.DY);
        ctx.rotate(angelRotation.value * (Math.PI / 180));

        // Use the same centered drawing logic as your draw function
        ctx.drawImage(
            angelSpirit,
            frame.SX, frame.SY, frame.SW, frame.SH,
            -sW / 2, -sH / 2, sW, sH
        );
        ctx.restore();
    }

    frameCount++;
    if (frameCount >= ANIMATION_SPEED) {
        frameCount = 0;

        if (currentFrameIndex === spiritFrames.length - 1) {
            currentFrameIndex = 0;
            isArrowShooting.value = false;
        } else {
            currentFrameIndex++;
        }

        if (currentFrameIndex === 4) {
            const correctedAngle = (angelRotation.value * (Math.PI / 180)) + Math.PI;
            spawnArrow(position.DX, position.DY, correctedAngle);
        }
    }


}

function drawAngel(
    ctx: CanvasRenderingContext2D | null,
    angelSpirit: HTMLImageElement,
    arrowSpirit: HTMLImageElement,
    position: SpiritPosition,
    spiritFrames: SpiritFrame[],
    scale: number = 1
) {
    if (!ctx || !angelSpirit || !arrowSpirit) return;

    const frame = spiritFrames[0];

    if (frame) {
        const sW = frame.SW * scale;
        const sH = frame.SH * scale;

        ctx.save();

        ctx.translate(position.DX, position.DY);
        ctx.rotate(angelRotation.value * (Math.PI / 180));

        ctx.drawImage(
            angelSpirit,
            frame.SX, frame.SY, frame.SW, frame.SH,
            -sW / 2, -sH / 2, sW, sH
        );

        ctx.restore();

    }
}

function drawArrows(ctx: CanvasRenderingContext2D, arrowSpirit: HTMLImageElement, spiritFrames: SpiritFrame[], scale: number = 1) {
    const frame = spiritFrames[0];
    if (!frame) return;

    const sW = frame.SW * scale;
    const sH = frame.SH * scale;

    for (let i = arrowProjectiles.value.length - 1; i >= 0; i--) {
        const arrow = arrowProjectiles.value[i];

        ctx.save();

        if (arrow) {

            arrow.velocityY += GRAVITY;

            arrow.currentX += arrow.velocityX;
            arrow.currentY += arrow.velocityY;

            arrow.rotation = Math.atan2(arrow.velocityY, arrow.velocityX); // RADIANS

            ctx.translate(arrow.currentX, arrow.currentY);
            ctx.rotate(arrow.rotation + Math.PI);

            ctx.drawImage(
                arrowSpirit,
                frame.SX, frame.SY, frame.SW, frame.SH,
                -sW / 2, -sH / 2, sW, sH
            );

            // 5. Cleanup: Remove if it leaves the canvas bounds
            if (arrow.currentY > ctx.canvas.height ||
                arrow.currentX > ctx.canvas.width ||
                arrow.currentX < 0) {
                arrowProjectiles.value.splice(i, 1);
            }
        }

        ctx.restore();
    }
}

function drawHearts(ctx: CanvasRenderingContext2D, heartSpirit: HTMLImageElement, spiritFrames: SpiritFrame[], scale: number = 1) {
    const frame = spiritFrames[0];
    if (!frame) return;

    const sW = frame.SW * scale;
    const sH = frame.SH * scale;

    for (let i = hearts.value.length - 1; i >= 0; i--) {
        const heart = hearts.value[i];

        ctx.save();

        if (heart) {
            ctx.translate(heart.currentX, heart.currentY);
            ctx.rotate(heart.rotation);

            ctx.drawImage(
                heartSpirit,
                frame.SX, frame.SY, frame.SW, frame.SH,
                -sW / 2, -sH / 2, sW, sH
            );

            if (heart.currentY > ctx.canvas.height ||
                heart.currentX > ctx.canvas.width ||
                heart.currentX < 0) {
                hearts.value.splice(i, 1);
            }
        }

        ctx.restore();
    }
}

function drawParticles(ctx: CanvasRenderingContext2D) {
    for (let i = particles.value.length - 1; i >= 0; i--) {
        const p = particles.value[i];

        if (!p) return;
        p.vy += 0.1; // Lighter gravity than arrows
        p.x += p.vx;
        p.y += p.vy;

        // Fade out
        p.life--;
        p.opacity = p.life / 60;

        // Draw a small circle or shard
        ctx.globalAlpha = p.opacity;
        ctx.fillStyle = p.color;
        ctx.beginPath();
        // Drawing tiny hearts or just circles
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalAlpha = 1.0;

        // Cleanup
        if (p.life <= 0) {
            particles.value.splice(i, 1);
        }
    }
}

function _getRandomPosition(ctx: CanvasRenderingContext2D): Omit<Heart, "velocityX" | "velocityY" | "rotation"> {
    return {
        currentX: Math.floor(Math.random() * ctx.canvas.width),
        currentY: Math.floor(Math.random() * ctx.canvas.height),
    }
}

function _createExplosion(x: number, y: number) {
    const particleCount = 12;
    for (let i = 0; i < particleCount; i++) {
        // Random angle in radians
        const angle = Math.random() * Math.PI * 2;
        // Random velocity
        const speed = Math.random() * 4 + 2;

        particles.value.push({
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            life: 40 + Math.random() * 20, // 40-60 frames
            opacity: 1,
            color: Math.random() > 0.5 ? '#ff4d6d' : '#ffb3c1' // Mix of pinks
        });
    }
}

function _checkCollisions() {
    // We loop backwards through arrows so we can safely splice
    for (let i = arrowProjectiles.value.length - 1; i >= 0; i--) {
        const arrow = arrowProjectiles.value[i];

        if (!arrow) continue;
        for (let j = hearts.value.length - 1; j >= 0; j--) {
            const heart = hearts.value[j];

            if (!heart) break;
            const dx = arrow.currentX - heart.currentX;
            const dy = arrow.currentY - heart.currentY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            // 64 is the base size. With SCALE 2 for arrow and 0.85 for heart,
            // a collision radius of about 40-50px usually feels "fair".
            const collisionDistance = 40;

            if (distance < collisionDistance) {
                score.value += 1;
                _createExplosion(heart.currentX, heart.currentY);

                arrowProjectiles.value.splice(i, 1);
                hearts.value.splice(j, 1);
                break;
            }
        }
    }
}

function onStart(_: CanvasRenderingContext2D | null) { return; }

function onUpdate(ctx: CanvasRenderingContext2D | null) {
    if (isGameOver.value) return;
    if (!ctx || !angelSpirit.value || !arrowSpirit.value || !heartSpirit.value) return;

    ctx.clearRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    // In onUpdate
    velocity.x += joystickPos.value.x * acceleration;
    velocity.y += joystickPos.value.y * acceleration;

    velocity.x *= friction;
    velocity.y *= friction;

    angelPos.value.x += velocity.x;
    angelPos.value.y += velocity.y;

    const SCALE = 2;
    const EFFECTIVE_SIZE = 64 * SCALE;
    const HALF_SIZE = EFFECTIVE_SIZE / 2;

    _checkCollisions()

    if (hearts.value.length < 10) {
        const randomPos = _getRandomPosition(ctx);
        hearts.value.push({
            currentX: randomPos.currentX,
            currentY: randomPos.currentY,
            velocityX: 0,
            velocityY: 0,
            rotation: Math.random() * Math.PI * 2
        })
    }

    if (angelPos.value.x < HALF_SIZE) angelPos.value.x = HALF_SIZE;
    if (angelPos.value.x > ctx.canvas.width - HALF_SIZE) angelPos.value.x = ctx.canvas.width - HALF_SIZE;

    if (angelPos.value.y < HALF_SIZE) angelPos.value.y = HALF_SIZE;
    if (angelPos.value.y > ctx.canvas.height - HALF_SIZE) angelPos.value.y = ctx.canvas.height - HALF_SIZE;

    if (isArrowShooting.value) {
        drawShootArrow(ctx, angelSpirit.value, {
            DX: angelPos.value.x,
            DY: angelPos.value.y
        }, spiritFrames, SCALE);
    } else {
        drawAngel(ctx, angelSpirit.value, arrowSpirit.value, {
            DX: angelPos.value.x,
            DY: angelPos.value.y
        }, spiritFrames, SCALE);
    }

    drawHearts(ctx, heartSpirit.value, spiritFrames, 0.85);
    drawArrows(ctx, arrowSpirit.value, spiritFrames, SCALE);
    drawParticles(ctx);
}

function onDestroy(_: CanvasRenderingContext2D | null) { console.log("Destroyed!") }

onMounted(() => {
    timerId.value = setInterval(() => {
        if (timeLeft.value == 0) {
            isGameOver.value = true;
            clearInterval(timerId.value);
            return;
        }

        timeLeft.value -= 1;
    }, 1000)
})

onUnmounted(() => {
    clearInterval(timerId.value)
})
</script>