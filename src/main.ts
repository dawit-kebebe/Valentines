import { addIcons, OhVueIcon } from 'oh-vue-icons';
import { GiArrowhead, IoHeart } from 'oh-vue-icons/icons';
import { createApp } from 'vue';
import App from './App.vue';
import router from './routes/router';
import './style.css';

addIcons(
    IoHeart,
    GiArrowhead
);

const app = createApp(App)

app.use(router)
app.component('v-icon', OhVueIcon);

app.mount('#app')
