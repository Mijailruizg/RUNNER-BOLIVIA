// Instancia única de Pinia. main.js la registra con app.use(pinia) y los
// stores (partida.js y ui.js) la usan también fuera de los componentes.
import { createPinia, setActivePinia } from 'pinia';

export const pinia = createPinia();
setActivePinia(pinia);
