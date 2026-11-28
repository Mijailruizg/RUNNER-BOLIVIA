import { createApp } from 'vue';
import '@fontsource/lilita-one/400.css';
import '@fontsource/nunito/700.css';
import '@fontsource/nunito/800.css';
import '@fontsource/nunito/900.css';
import './styles/main.css';
import App from './App.vue';
import { pinia } from './store/pinia.js';

createApp(App).use(pinia).mount('#app');
