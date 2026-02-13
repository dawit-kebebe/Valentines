<template>

    <v-icon class="heart" name="io-heart" />

</template>
<script setup lang="ts">

</script>
<style lang="css" scoped>
.heart {
    color: red;
    font-size: 200px;
    animation: heart-pulse 0.2s infinite ease-out;
}

@keyframes heart-pulse {
    0% {
        transform: scale(0.8);
    }

    50% {
        transform: scale(1.2);
    }

    70% {
        transform: scale(0.95);
    }

    100% {
        transform: scale(0.8);
    }
}
</style>