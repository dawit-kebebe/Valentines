<template>
    <div class="w-full h-screen flex flex-col items-center justify-center bg-linear-to-br from-pink-200 to-red-300">
        <h1 class="text-red-900 max-w-xl text-center text-3xl font-bold mb-8">Welcome to Valentine's Day Game sweety!
        </h1>
        <div class="flex gap-4 justify-center flex-wrap">
            <ChoiceButton>
                <router-link to="/angel">
                    <img :src="Angel" alt="Angel" class="w-40 h-40" />
                </router-link>
            </ChoiceButton>
            <ChoiceButton>
                <router-link to="/fall-in-love">
                    <img :src="FallInLove" alt="Fall in Love" class="w-40 h-40" />
                </router-link>
            </ChoiceButton>
            <ChoiceButton>
                <router-link to="/heart-break">
                    <img :src="HeartBreak" alt="Heart Break" class="w-40 h-40" />
                </router-link>
            </ChoiceButton>
        </div>
    </div>
</template>
<script setup lang="ts">
import Angel from '@/assets/angel.png'
import FallInLove from '@/assets/fall-in-love.png'
import HeartBreak from '@/assets/heart-break.png'

import ChoiceButton from '../components/ChoiceButton.vue'
import { RouterLink } from 'vue-router';
</script>