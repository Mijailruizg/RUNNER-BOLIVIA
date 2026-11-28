import poderesData from '../../data/poderes.json' with { type: 'json' };

// Constantes globales del mundo. 1 unidad del mundo = 1 metro.
export const LANE_W = 2.4;
export const LANES = [-LANE_W, 0, LANE_W];
export const ROAD_HALF = LANE_W * 1.5;
export const SIDEWALK = 2.0;

export const CAM_H = 4.3;
export const CAM_DIST = 6.2;
export const Z_FAR = 150;
export const FOG_START = 70;

export const PLAYER_H = 1.7;
export const PLAYER_SLIDE_H = 0.72;
export const PLAYER_HALF_W = 0.38;
export const PLAYER_HALF_D = 0.35;

export const GRAVITY = 44;
export const JUMP_V = 13.4; // ~2.0 m de altura
export const BOOTS_GRAVITY = 30;
export const BOOTS_JUMP_V = 17.5; // ~5 m de altura
export const SLIDE_TIME = 0.68;
export const LANE_SWITCH_RATE = 17;

export const SPEED_START = 13.5;
export const SPEED_MAX = 32;
export const BIOME_LENGTH = 1100;

// Resolución de texturas: píxeles por metro
export const PPU_HI = 100;
export const PPU_SCENERY = 48;

// Potenciadores: definidos en src/data/poderes.json (nombre, descripción, imagen, duración, color)
export const POWERUPS = Object.fromEntries(
  Object.entries(poderesData.poderes).map(([id, p]) => [id, { ...p, color: parseInt(p.color.slice(1), 16), css: p.css || p.color }])
);
export const POWERUP_IDS = Object.keys(POWERUPS);
export const UPGRADE_STEP = poderesData.aumentoPorNivel; // +18% de duración por nivel
export const UPGRADE_MAX = poderesData.nivelMaximo;
export const UPGRADE_COSTS = poderesData.costosMejora;

export function powerDuration(id, level = 0) {
  return POWERUPS[id].baseDuration * (1 + UPGRADE_STEP * level);
}
