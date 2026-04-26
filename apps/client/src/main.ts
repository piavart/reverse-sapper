import { createApp } from 'vue';
import App from './App.vue';
import { router } from './router';
import { installSocket } from './lib/socket';
import { initAuthStore } from './stores/authStore';
import 'bootstrap/dist/css/bootstrap.min.css';
import 'bootstrap-vue-next/dist/bootstrap-vue-next.css';
import './style.css';

const app = createApp(App);

initAuthStore();
app.use(router);
installSocket(app, { autoConnect: true });

app.mount('#app');
