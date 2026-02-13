import { createRouter, createWebHistory } from 'vue-router'
import Angel from '../pages/Angel.vue'
import StartMenu from '../pages/StartMenu.vue';
import HeartBreak from '../pages/HeartBreak.vue';
import FallInLove from '../pages/FallInLove.vue';

const routes = [
    { path: '/', name: 'start-menu', component: StartMenu },
    { path: '/angel', name: 'angel', component: Angel },
    { path: '/heart-break', name: 'heart-break', component: HeartBreak },
    { path: '/fall-in-love', name: 'fall-in-love', component: FallInLove }
]

const router = createRouter({
    history: createWebHistory(),
    routes
})

export default router   