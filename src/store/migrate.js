// Migración del guardado (sin dependencias, probada con `npm test`).

export const SAVE_VERSION = 2;

// Personajes de la versión 1 → corredores de Bolivia Runner (mismo hueco y precio)
export const CHAR_MIGRATION = { nova: 'evo', kai: 'jhonny', zuri: 'martina', remy: 'inti', lumi: 'killa' };

/**
 * Convierte un guardado antiguo al esquema actual conservando monedas (ahora hojas),
 * récords, estadísticas, historial, mejoras, accesorios y compras de personajes.
 * Devuelve { data, notes } con notas sobre lo que se adaptó.
 */
export function migrateSave(raw) {
  const notes = [];
  if (!raw || typeof raw !== 'object') return { data: null, notes };
  const data = JSON.parse(JSON.stringify(raw));
  const v = data.version || 1;
  if (v < 2) {
    const map = (id) => CHAR_MIGRATION[id] || id;
    if (Array.isArray(data.ownedChars)) data.ownedChars = [...new Set(data.ownedChars.map(map))];
    if (data.selectedChar) data.selectedChar = map(data.selectedChar);
    if (Array.isArray(data.history)) data.history.forEach((h) => { h.charId = map(h.charId); });
    notes.push('Personajes migrados: Nova→Evo, Kai→Jhonny, Zuri→Martina, Remy→Inti, Lumi→Killa');
    // las misiones de la v1 siguen siendo válidas; se conservan
    data.selectedPursuer = data.selectedPursuer || 'rodrigo';
    data.mapBest = data.mapBest || {};
    data.mapsSeen = data.mapsSeen || [];
    data.menuMap = data.menuMap || 0;
    // Los récords de la v1 se lograron en los 3 mapas antiguos: se conservan como récord general
    notes.push('Récords, hojas (antes monedas), mejoras y accesorios conservados');
    data.version = 2;
  }
  // garantizar que los dos corredores gratuitos estén siempre disponibles
  if (!Array.isArray(data.ownedChars)) data.ownedChars = [];
  for (const id of ['evo', 'jhonny']) if (!data.ownedChars.includes(id)) data.ownedChars.unshift(id);
  return { data, notes };
}
