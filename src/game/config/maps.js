// Las regiones (niveles) se definen en src/data/niveles.json.
// Para añadir una región nueva basta con agregar un objeto a ese JSON:
// la rotación, transiciones, texturas, audio y pantallas se adaptan solos.
import nivelesData from '../../data/niveles.json' with { type: 'json' };

export const SEGMENT_LENGTH = 1100;

const toInt = (c) => (typeof c === 'string' && c[0] === '#' ? parseInt(c.slice(1), 16) : c);
const colorsToInt = (o) => { if (!o) return o; const r = { ...o }; for (const k in r) r[k] = toInt(r[k]); return r; };

/** Convierte los colores "#rrggbb" del JSON al formato numérico que usa Phaser */
function prepare(m) {
  return {
    ...m,
    road: colorsToInt(m.road),
    wetRoad: colorsToInt(m.wetRoad),
    gap: colorsToInt(m.gap),
    fog: toInt(m.fog),
    tint: toInt(m.tint),
    particles: { ...m.particles, tints: (m.particles.tints || []).map(toInt) },
    mechanics: m.mechanics || {},
    tall: m.tall || [],
    props: m.props || [],
    landmarks: m.landmarks || [],
    details: m.details || [],
    flyers: m.flyers || []
  };
}

export const MAPS = nivelesData.map(prepare);

/*
  Campos de cada mapa:
  - sky: degradado [arriba, medio, horizonte]; sun: sol/luna; bg: dibujos de fondo (far/mid)
  - road: estilo y colores de calzada; sidewalk: ancho de acera (m)
  - tall / props: decorado lateral (generado por boliviaArt.js)
  - obstacles: aspecto de cada tipo jugable (low=saltar, high=deslizarse, block=tren largo,
    mover=vehículo en movimiento, ramp=rampa) y gap=estilo de hueco
  - particles: partículas ambientales; flyers: aves/mariposas decorativas
  - mechanics: rain (prob. de lluvia), flood, wet (prob. de temporada húmeda), wind,
    hill (pendientes visuales), curve (curvas visuales), dust, pier, bridge, coinBoost, narrow
  - music / ambient: audio sintetizado
  - song: canción de la región (MP3 en public/assets/music/<id>.mp3 o, si no existe, reproductor oficial de YouTube)
*/

export const MAP_COUNT = MAPS.length;
export const CYCLE_LENGTH = SEGMENT_LENGTH * MAP_COUNT;

/** Estado de rotación para una distancia acumulada (metros) */
export function mapState(distance) {
  const d = Math.max(0, distance);
  const segment = Math.floor(d / SEGMENT_LENGTH);
  return {
    segment,
    mapIndex: segment % MAP_COUNT,
    cycle: Math.floor(d / CYCLE_LENGTH),
    into: d - segment * SEGMENT_LENGTH,
    toNext: SEGMENT_LENGTH - (d - segment * SEGMENT_LENGTH),
    nextIndex: (segment + 1) % MAP_COUNT
  };
}

export function mapIndexAt(az) {
  return Math.floor(Math.max(0, az) / SEGMENT_LENGTH) % MAP_COUNT;
}

export function mapAt(az) {
  return MAPS[mapIndexAt(az)];
}

/** Zona segura alrededor del cambio de región (sin obstáculos) */
export function inTransitionZone(az) {
  if (az < SEGMENT_LENGTH - 40) return false;
  const into = az % SEGMENT_LENGTH;
  return into < 45 || into > SEGMENT_LENGTH - 30;
}

/** Dificultad progresiva con límite: crece en la carrera y un poco con cada ciclo */
export function difficultyFor(runMeters, cycle) {
  return Math.min(1.3, Math.min(1, runMeters / 4500) + Math.min(0.3, cycle * 0.1));
}
