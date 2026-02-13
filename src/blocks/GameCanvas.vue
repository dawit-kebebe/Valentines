<template>
    <div class="w-full h-contain">
        <canvas ref="canvas" />
    </div>
</template>
<script setup lang="ts">
import { onMounted, onUnmounted, ref } from 'vue';

const canvas = ref<HTMLCanvasElement | null>(null);
const ctx = ref<CanvasRenderingContext2D | null>(null);
const animationFrameId = ref<number>(0);

const props = defineProps<{
    onStart: (ctx: CanvasRenderingContext2D | null) => void | undefined;
    onUpdate: (ctx: CanvasRenderingContext2D | null) => void | undefined;
    onDestroy: (ctx: CanvasRenderingContext2D | null) => void | undefined;
}>();

onMounted(() => {
    if (canvas.value) {
        canvas.value.width = window.innerWidth;
        canvas.value.height = window.innerHeight;

        const context = canvas.value.getContext('2d');
        if (context) {
            ctx.value = context;
            if (props.onStart) {
                props.onStart(ctx.value);
            }

            // let animationFrameId: number;
            const fps = 60;
            const interval = 1000 / fps;
            let lastTime = performance.now();

            const update = (now: number) => {
                const delta = now - lastTime;
                if (delta >= interval) {
                    lastTime = now;
                    if (props.onUpdate) {
                        props.onUpdate(ctx.value);
                    }
                }
                animationFrameId.value = requestAnimationFrame(update);
            };

            animationFrameId.value = requestAnimationFrame(update);
        }
    }
});

onUnmounted(() => {
    cancelAnimationFrame(animationFrameId.value);
    if (props.onDestroy) {
        props.onDestroy(ctx.value);
    }
});

</script>