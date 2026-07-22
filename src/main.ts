import './assets/main.css';

import { createApp } from 'vue';
import { createPinia } from 'pinia';
import 'element-plus/dist/index.css';
import App from './App.vue';
import router from './router';
import { useAuthStore } from './stores/auth';

const app = createApp(App);

// Use Pinia
const pinia = createPinia();
app.use(pinia);

// Use Router
app.use(router);

// Initialize auth store (must be after pinia is installed)
const authStore = useAuthStore();
authStore.init();

app.mount('#app');
