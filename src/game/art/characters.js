// Personajes (skins), perseguidores y accesorios.
// Los datos están en src/data/personajes.json y src/data/accesorios.json:
// para añadir una skin nueva basta con agregar un objeto al JSON.
// Los personajes basados en figuras públicas son caricaturas de PARODIA FICTICIA.
import personajes from '../../data/personajes.json' with { type: 'json' };
import accesorios from '../../data/accesorios.json' with { type: 'json' };

export const CHARACTERS = personajes.corredores;
export const PURSUERS = personajes.perseguidores;
export const ACCESSORIES = accesorios;

export function getCharacter(id) {
  return CHARACTERS.find((c) => c.id === id) || PURSUERS.find((c) => c.id === id) || CHARACTERS[0];
}

export function getPursuer(id) {
  return PURSUERS.find((c) => c.id === id) || PURSUERS[0];
}
