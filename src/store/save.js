// Store de Pinia "partida": datos del jugador que muestra la interfaz
// (hojas, récords, personajes, accesorios, mejoras, misiones, logros, ajustes).
// Se guarda solo en localStorage con $subscribe.
// Las misiones y logros vienen de src/data/misiones.json y src/data/logros.json.
import { defineStore } from 'pinia';
import { pinia } from './pinia.js';
import { CHARACTERS, ACCESSORIES } from '../game/art/characters.js';
import { POWERUP_IDS, UPGRADE_MAX, UPGRADE_COSTS } from '../game/config/constants.js';
import { MAPS } from '../game/config/maps.js';
import { migrateSave, SAVE_VERSION } from './migrate.js';
import MISIONES from '../data/misiones.json' with { type: 'json' };
import LOGROS from '../data/logros.json' with { type: 'json' };
import PREMIUM from '../data/premium.json' with { type: 'json' };

export { UPGRADE_COSTS };
export const ACHIEVEMENTS = LOGROS;
export { PREMIUM };
const G = PREMIUM.ganar;

const KEY = 'rushland.save.v1';

function defaults() {
  return {
    version: SAVE_VERSION,
    coins: 0,
    bestScore: 0,
    bestDistance: 0,
    selectedChar: 'evo',
    ownedChars: CHARACTERS.filter((c) => !c.price).map((c) => c.id),
    // tienda premium (estilo Roblox, con gemas que se ganan jugando)
    gems: 0,
    vip: false,
    ownedFx: [],
    fx: null,
    boosts: Object.fromEntries(PREMIUM.potenciadores.map((b) => [b.id, 0])),
    selectedPursuer: 'rodrigo',
    mapBest: {},
    mapsSeen: [],
    menuMap: 0,
    ownedAcc: [],
    equipped: { head: null, ears: null, back: null },
    upgrades: Object.fromEntries(POWERUP_IDS.map((id) => [id, 0])),
    stats: { runs: 0, distance: 0, coins: 0, jumps: 0, slides: 0, powerups: 0, playTime: 0, crashes: 0, falls: 0, smashed: 0, lanes: 0 },
    history: [],
    missions: [],
    missionsDone: 0,
    achievements: {},
    daily: { last: null, streak: 0 },
    settings: { music: 0.6, sfx: 0.8, quality: 'alta', showFps: false, musicSource: 'songs' }
  };
}

function load() {
  const base = defaults();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const { data, notes } = migrateSave(JSON.parse(raw));
    if (notes.length) console.info('[Guardado] Migración:', notes.join(' | '));
    for (const k of Object.keys(base)) {
      if (data[k] === undefined) continue;
      if (base[k] && typeof base[k] === 'object' && !Array.isArray(base[k])) base[k] = { ...base[k], ...data[k] };
      else base[k] = data[k];
    }
  } catch (e) {
    if (typeof localStorage !== 'undefined') console.warn('No se pudo leer el guardado', e);
  }
  return base;
}

// ------------------------------------------------------------ ayudas de datos
const dayKey = (d = new Date()) => `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
const plantilla = (type) => MISIONES.find((x) => x.type === type);

export function missionText(m) {
  const t = plantilla(m.type);
  return t ? t.texto.replace('{n}', m.target.toLocaleString('es')) : m.type;
}

/** Estadísticas derivadas de la carrera para las misiones de regiones */
function runStats(r) {
  const idx = (id) => MAPS.findIndex((m) => m.id === id);
  return {
    ...r,
    scz_meters: (r.mapMeters || [])[idx('santacruz')] || 0,
    amazon_clean: (r.completedMaps || []).includes(idx('amazonia')) && !((r.mapStumbles || [])[idx('amazonia')]) ? 1 : 0,
    uyuni_leaves: (r.mapLeaves || [])[idx('uyuni')] || 0,
    reach_lapaz: (r.mapsVisited || []).includes(idx('lapaz')) ? 1 : 0,
    regions: r.regions || 0
  };
}

/** Progreso que tendría la misión m sumando la carrera r */
function progresoCon(m, t, r) {
  if (t.cumulative) return m.progress + (t.stat === 'runs' ? 1 : r[t.stat] || 0);
  return Math.max(m.progress, r[t.stat] || 0);
}

/** Misiones que la carrera en curso ya cumple (para avisar en vivo, sin pagar todavía) */
export function misionesEnVivo(r0) {
  const r = runStats(r0);
  return save.missions
    .map((m) => ({ m, t: plantilla(m.type) }))
    .filter(({ m, t }) => t && progresoCon(m, t, r) >= m.target)
    .map(({ m }) => ({ id: m.id, text: missionText(m), reward: m.reward }));
}

/** Evalúa la regla JSON de un logro: { de: 'jugador'|'carrera', campo, min, sinPractica } */
function cumpleRegla(regla, s, run) {
  const valores = {
    todosLosCorredores: CHARACTERS.filter((c) => c.moneda !== 'gemas').length,
    nivelMaximo: UPGRADE_MAX
  };
  const min = typeof regla.min === 'string' ? valores[regla.min] : regla.min;
  let fuente;
  if (regla.de === 'carrera') {
    if (!run || (regla.sinPractica && run.practice)) return false;
    fuente = run;
  } else {
    fuente = { ...s, mejoraMaxima: Math.max(0, ...Object.values(s.upgrades)) };
  }
  const valor = regla.campo.split('.').reduce((o, k) => (o == null ? undefined : o[k]), fuente);
  return typeof valor === 'number' && valor >= min;
}

// ------------------------------------------------------------ store
export const useSaveStore = defineStore('partida', {
  state: load,
  getters: {
    multiplicadorBase: (s) => Math.min(30, 1 + Math.floor(s.missionsDone / 3)),
    recompensaDiaria: (s) => 100 * Math.min(7, s.daily.streak + 1),
    diariaDisponible: (s) => s.daily.last !== dayKey()
  },
  actions: {
    newMission(level) {
      const active = new Set(this.missions.map((m) => m.type));
      const pool = MISIONES.filter((t) => !active.has(t.type));
      const t = pool[Math.floor(Math.random() * pool.length)];
      const target = t.fixed ? t.base : t.base + t.step * level;
      return { id: Math.random().toString(36).slice(2, 9), type: t.type, target, progress: 0, reward: 150 + level * 60 };
    },
    ensureMissions() {
      while (this.missions.length < 3) this.missions.push(this.newMission(Math.floor(this.missionsDone / 3)));
    },
    checkAchievements(run) {
      const unlocked = [];
      for (const a of LOGROS) {
        if (this.achievements[a.id]) continue;
        if (cumpleRegla(a.regla, this, run)) {
          this.achievements[a.id] = Date.now();
          this.coins += a.reward;
          this.gems += G.logro;
          if (a.acc && !this.ownedAcc.includes(a.acc)) this.ownedAcc.push(a.acc);
          unlocked.push(a);
        }
      }
      return unlocked;
    },
    applyRun(r0) {
      const r = runStats(r0);
      const s = this.stats;
      for (const i of r.mapsVisited || []) if (!this.mapsSeen.includes(i)) this.mapsSeen.push(i);
      (r.mapMeters || []).forEach((m, i) => { if (m > (this.mapBest[i] || 0)) this.mapBest[i] = m; });
      if (r.practice) {
        // la práctica da hojas y cuenta para las misiones, pero no altera récords ni historial
        s.coins += r.coins;
        this.coins += r.coins;
        const completed = this.progresarMisiones(r);
        return { newRecord: false, prevBest: this.bestScore, completed, achievements: this.checkAchievements(r), practice: true };
      }
      s.runs++;
      s.distance += r.distance;
      s.coins += r.coins;
      s.jumps += r.jumps;
      s.slides += r.slides;
      s.powerups += r.powerups;
      s.playTime += r.time;
      s.smashed += r.smashed;
      s.lanes += r.lanes;
      if (r.cause === 'fall') s.falls++;
      else if (r.cause !== 'quit') s.crashes++;
      this.coins += r.coins;
      const bonusVip = this.vip ? Math.round(r.coins * PREMIUM.vip.bonoHojas) : 0;
      this.coins += bonusVip;
      const gemsRun = Math.floor(r.distance / 1000) * G.cada1000m;
      this.gems += gemsRun;
      const newRecord = r.score > this.bestScore;
      const prevBest = this.bestScore;
      if (newRecord) this.bestScore = r.score;
      if (r.distance > this.bestDistance) this.bestDistance = r.distance;
      this.history.unshift({ date: Date.now(), score: r.score, distance: r.distance, coins: r.coins, charId: r.charId, biome: r.biome, regions: r.regions });
      if (this.history.length > 20) this.history.length = 20;

      const completed = this.progresarMisiones(r);
      const achievements = this.checkAchievements(r);
      return { newRecord, prevBest, completed, achievements, bonusVip, gemsRun };
    },
    /** Suma el progreso de la carrera a cada misión; paga el premio de las completadas */
    progresarMisiones(r) {
      const completed = [];
      for (const m of this.missions) {
        const t = plantilla(m.type);
        if (!t) continue;
        m.progress = progresoCon(m, t, r);
        if (m.progress >= m.target) completed.push(m);
      }
      for (const m of completed) {
        this.coins += m.reward;
        this.gems += G.mision;
        this.missionsDone++;
        this.missions.splice(this.missions.indexOf(m), 1);
      }
      this.ensureMissions();
      return completed.map((m) => ({ id: m.id, text: missionText(m), reward: m.reward }));
    },
    buyCharacter(id) {
      const c = CHARACTERS.find((x) => x.id === id);
      const wallet = c && c.moneda === 'gemas' ? 'gems' : 'coins';
      if (!c || this.ownedChars.includes(id) || this[wallet] < c.price) return false;
      this[wallet] -= c.price;
      this.ownedChars.push(id);
      this.selectedChar = id;
      this.checkAchievements(null);
      return true;
    },
    buyAccessory(id) {
      const a = ACCESSORIES.find((x) => x.id === id);
      if (!a || this.ownedAcc.includes(id) || this.coins < a.price) return false;
      this.coins -= a.price;
      this.ownedAcc.push(id);
      this.equipped[a.slot] = id;
      this.checkAchievements(null);
      return true;
    },
    toggleAccessory(id) {
      const a = ACCESSORIES.find((x) => x.id === id);
      if (!a || !this.ownedAcc.includes(id)) return;
      this.equipped[a.slot] = this.equipped[a.slot] === id ? null : id;
    },
    buyUpgrade(id) {
      const lvl = this.upgrades[id] || 0;
      if (lvl >= UPGRADE_MAX) return false;
      const cost = UPGRADE_COSTS[lvl];
      if (this.coins < cost) return false;
      this.coins -= cost;
      this.upgrades[id] = lvl + 1;
      this.checkAchievements(null);
      return true;
    },
    claimDaily() {
      if (this.daily.last === dayKey()) return 0;
      const y = new Date();
      y.setDate(y.getDate() - 1);
      const streak = this.daily.last === dayKey(y) ? this.daily.streak + 1 : 1;
      const reward = 100 * Math.min(7, streak);
      this.daily = { last: dayKey(), streak };
      this.coins += reward;
      this.gems += G.diario + (this.vip ? PREMIUM.vip.bonoDiarioGemas : 0);
      return reward;
    },
    buyFx(id) {
      const f = PREMIUM.efectos.find((x) => x.id === id);
      if (!f || this.ownedFx.includes(id) || this.gems < f.price) return false;
      this.gems -= f.price;
      this.ownedFx.push(id);
      this.fx = id;
      return true;
    },
    toggleFx(id) {
      if (!this.ownedFx.includes(id)) return;
      this.fx = this.fx === id ? null : id;
    },
    buyBoost(id) {
      const b = PREMIUM.potenciadores.find((x) => x.id === id);
      if (!b || this.gems < b.price) return false;
      this.gems -= b.price;
      this.boosts[id] = (this.boosts[id] || 0) + 1;
      return true;
    },
    buyVip() {
      if (this.vip || this.gems < PREMIUM.vip.price) return false;
      this.gems -= PREMIUM.vip.price;
      this.vip = true;
      return true;
    },
    exchangeGems() {
      const c = G.cambio;
      if (this.coins < c.hojas) return false;
      this.coins -= c.hojas;
      this.gems += c.gemas;
      return true;
    },
    /** Al empezar una carrera normal: gasta un potenciador de cada tipo comprado */
    takeBoosts() {
      const used = [];
      for (const b of PREMIUM.potenciadores) {
        if ((this.boosts[b.id] || 0) > 0) { this.boosts[b.id]--; used.push(b.id); }
      }
      return used;
    },
    /** Si la segunda oportunidad no se usó (la carrera terminó sin choque), se devuelve */
    refundBoost(id) {
      this.boosts[id] = (this.boosts[id] || 0) + 1;
    },
    resetProgress() {
      const keep = { ...this.settings };
      this.$patch((s) => Object.assign(s, defaults(), { settings: keep }));
      this.ensureMissions();
    }
  }
});

export const save = useSaveStore(pinia);
save.ensureMissions();

// Guardado automático: cada cambio del store se escribe en localStorage
let saveTimer = null;
export function persist() {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try { localStorage.setItem(KEY, JSON.stringify(save.$state)); } catch (e) { console.warn('No se pudo guardar', e); }
  }, 120);
}
save.$subscribe(persist, { detached: true });

// Funciones con los nombres de siempre (los componentes las siguen usando)
export const ensureMissions = () => save.ensureMissions();
export const checkAchievements = (run) => save.checkAchievements(run);
export const applyRun = (r) => save.applyRun(r);
export const buyCharacter = (id) => save.buyCharacter(id);
export const buyAccessory = (id) => save.buyAccessory(id);
export const toggleAccessory = (id) => save.toggleAccessory(id);
export const buyUpgrade = (id) => save.buyUpgrade(id);
export const claimDaily = () => save.claimDaily();
export const resetProgress = () => save.resetProgress();
export const baseMultiplier = () => save.multiplicadorBase;
export const dailyAvailable = () => save.daily.last !== dayKey();
export function dailyReward(streak = save.daily.streak + 1) {
  return 100 * Math.min(7, streak);
}
