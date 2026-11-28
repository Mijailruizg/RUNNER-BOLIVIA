// Música regional de Bolivia sintetizada en tiempo real.
// Todas las melodías son composiciones ORIGINALES que usan el ritmo, la escala
// y la instrumentación típica de cada género (no copian canciones existentes).

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);
const MAJOR = [0, 2, 4, 5, 7, 9, 11];
const MINOR = [0, 2, 3, 5, 7, 8, 10];
const PENTA_MIN = [0, 3, 5, 7, 10];
const PENTA_MAJ = [0, 2, 4, 7, 9];

function deg(root, scale, d) {
  const n = scale.length;
  const o = Math.floor(d / n);
  return root + scale[((d % n) + n) % n] + 12 * o;
}

function chord(root, q) {
  const iv = q === 'm' ? [0, 3, 7] : q === '7' ? [0, 4, 7, 10] : q === 'dim' ? [0, 3, 6] : [0, 4, 7];
  return iv.map((x) => root + x);
}

// ------------------------------------------------------------------ instrumentos
function voice(E, o) {
  const c = E.ctx;
  const { type = 'triangle', f, t, dur, vol, a = 0.01, r = 0.12, lp, lpTo, q = 1, vib = 0, vibRate = 5.5, detune = 0, scoop = 0 } = o;
  const osc = c.createOscillator();
  osc.type = type;
  if (scoop) {
    osc.frequency.setValueAtTime(f * (1 - scoop), t);
    osc.frequency.exponentialRampToValueAtTime(f, t + 0.06);
  } else osc.frequency.setValueAtTime(f, t);
  if (detune) osc.detune.value = detune;
  let node = osc;
  if (lp) {
    const fl = c.createBiquadFilter();
    fl.type = 'lowpass';
    fl.frequency.setValueAtTime(lp, t);
    if (lpTo) fl.frequency.exponentialRampToValueAtTime(lpTo, t + Math.max(0.05, dur));
    fl.Q.value = q;
    osc.connect(fl);
    node = fl;
  }
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(vol, t + a);
  g.gain.setTargetAtTime(0.0001, t + Math.max(a, dur), r / 3);
  node.connect(g);
  g.connect(E.musicBus);
  if (vib) {
    const lfo = c.createOscillator();
    const lg = c.createGain();
    lfo.frequency.value = vibRate;
    lg.gain.setValueAtTime(0, t);
    lg.gain.linearRampToValueAtTime(f * (Math.pow(2, vib / 1200) - 1), t + 0.18);
    lfo.connect(lg);
    lg.connect(osc.frequency);
    lfo.start(t);
    lfo.stop(t + dur + r + 0.1);
  }
  osc.start(t);
  osc.stop(t + dur + r + 0.1);
}

const I = {
  // cuerda pulsada: charango (agudo, brillante) y guitarra
  pluck(E, n, t, vol, bright = 3000, decay = 0.35) {
    voice(E, { type: 'triangle', f: NOTE(n), t, dur: 0.02, vol, a: 0.003, r: decay, lp: bright, lpTo: 700 });
    voice(E, { type: 'square', f: NOTE(n), t, dur: 0.01, vol: vol * 0.25, a: 0.002, r: decay * 0.5, lp: bright * 1.3, lpTo: 900 });
  },
  charango(E, notes, t, vol, up) {
    const ns = up ? [...notes].reverse() : notes;
    ns.forEach((n, i) => I.pluck(E, n + 12, t + i * 0.011, vol, 4200, 0.28));
  },
  guitar(E, notes, t, vol, up) {
    const ns = up ? [...notes].reverse() : notes;
    ns.forEach((n, i) => I.pluck(E, n, t + i * 0.014, vol, 2400, 0.5));
  },
  // vientos andinos
  quena(E, n, t, dur, vol) {
    voice(E, { type: 'sine', f: NOTE(n), t, dur, vol, a: 0.05, r: 0.15, vib: 14, vibRate: 5.2 });
    voice(E, { type: 'triangle', f: NOTE(n), t, dur, vol: vol * 0.22, a: 0.06, r: 0.12, lp: 3500 });
    E.noiseHit(E.musicBus, t, 0.09, vol * 0.18, 'bandpass', NOTE(n) * 2, { q: 4 });
  },
  siku(E, n, t, dur, vol) {
    voice(E, { type: 'triangle', f: NOTE(n), t, dur, vol, a: 0.03, r: 0.1, scoop: 0.03, lp: 2800 });
    voice(E, { type: 'sine', f: NOTE(n), t, dur, vol: vol * 0.5, a: 0.03, r: 0.1 });
    E.noiseHit(E.musicBus, t, dur * 0.6, vol * 0.3, 'bandpass', NOTE(n) * 1.5, { q: 2 });
  },
  flute(E, n, t, dur, vol) {
    voice(E, { type: 'sine', f: NOTE(n), t, dur, vol, a: 0.02, r: 0.08, vib: 8, vibRate: 6 });
    E.noiseHit(E.musicBus, t, 0.05, vol * 0.12, 'bandpass', NOTE(n) * 2, { q: 5 });
  },
  // bronces de banda (trompetas, trombones, tuba)
  brass(E, n, t, dur, vol) {
    for (const d of [-7, 7]) voice(E, { type: 'sawtooth', f: NOTE(n), t, dur, vol: vol * 0.5, a: 0.03, r: 0.1, lp: 700, lpTo: 2600, q: 1.5, detune: d });
  },
  tuba(E, n, t, dur, vol) {
    voice(E, { type: 'sawtooth', f: NOTE(n), t, dur, vol, a: 0.02, r: 0.08, lp: 450, q: 2 });
  },
  accordion(E, notes, t, dur, vol) {
    for (const n of notes) for (const d of [-8, 8]) voice(E, { type: 'square', f: NOTE(n), t, dur, vol: vol * 0.3, a: 0.02, r: 0.06, lp: 2200, detune: d });
  },
  violin(E, n, t, dur, vol) {
    voice(E, { type: 'sawtooth', f: NOTE(n), t, dur, vol, a: 0.07, r: 0.15, lp: 3200, q: 1.2, vib: 18, vibRate: 6 });
  },
  piano(E, notes, t, vol) {
    for (const n of notes) voice(E, { type: 'triangle', f: NOTE(n), t, dur: 0.05, vol, a: 0.004, r: 0.9, lp: 2600, lpTo: 900 });
  },
  harpsichord(E, n, t, vol) {
    voice(E, { type: 'square', f: NOTE(n), t, dur: 0.02, vol, a: 0.002, r: 0.35, lp: 3000, lpTo: 900 });
  },
  bass(E, n, t, dur, vol, type = 'triangle') {
    voice(E, { type, f: NOTE(n), t, dur, vol, a: 0.01, r: 0.1, lp: 700 });
  },
  // percusión
  bombo(E, t, vol = 0.9) {
    E.tone(E.musicBus, 'sine', 95, t, 0.4, vol, { to: 42, glide: 0.18 });
    E.noiseHit(E.musicBus, t, 0.08, vol * 0.25, 'lowpass', 300);
  },
  caja(E, t, vol = 0.3) {
    E.noiseHit(E.musicBus, t, 0.11, vol, 'bandpass', 1900, { q: 0.8 });
    E.tone(E.musicBus, 'triangle', 210, t, 0.06, vol * 0.4, { to: 150 });
  },
  shaker(E, t, vol = 0.05) { E.noiseHit(E.musicBus, t, 0.05, vol, 'highpass', 6500); },
  clap(E, t, vol = 0.18) { E.noiseHit(E.musicBus, t, 0.07, vol, 'bandpass', 1400, { q: 1.2 }); },
  matraca(E, t, vol = 0.12) {
    // matraca de la morenada: ráfaga de golpes secos
    for (let i = 0; i < 6; i++) E.noiseHit(E.musicBus, t + i * 0.024, 0.018, vol * (1 - i * 0.08), 'bandpass', 3200, { q: 3 });
  },
  shout(E, t, vol = 0.12) { E.noiseHit(E.musicBus, t, 0.2, vol, 'bandpass', 900, { to: 600, q: 4 }); }
};

// ------------------------------------------------------------------ géneros
// Cada frase: [paso, grado de la escala, duración en pasos]
export const REGIONAL = {
  // Taquirari cruceño: alegre, de carnaval, con bronces y acordeón
  santacruz: {
    steps: 16, stepDur: 0.125, root: 55, scale: MAJOR,
    prog: [[0, 'M'], [0, 'M'], [7, '7'], [0, 'M'], [5, 'M'], [0, 'M'], [7, '7'], [0, 'M']],
    A: [[0, 4, 2], [2, 4, 2], [4, 5, 2], [6, 4, 2], [8, 2, 3], [11, 1, 1], [12, 0, 4], [16, 1, 2], [18, 2, 2], [20, 4, 2], [22, 2, 2], [24, 1, 6], [30, 4, 2]],
    B: [[0, 7, 2], [2, 7, 2], [4, 8, 2], [6, 7, 2], [8, 5, 4], [12, 4, 4], [16, 3, 2], [18, 4, 2], [20, 5, 2], [22, 3, 2], [24, 2, 4], [28, 0, 4]],
    play(E, s, b, t, ch, lead) {
      if (s === 0 || s === 8) I.bombo(E, t, 0.8);
      if (s === 4 || s === 12 || s === 14) I.caja(E, t, 0.26);
      if (s % 2 === 0) I.shaker(E, t, 0.04);
      if (s === 2 || s === 6 || s === 10 || s === 14) I.accordion(E, ch.map((n) => n + 12), t, 0.1, 0.07);
      if (s === 0) I.tuba(E, ch[0] - 12, t, 0.22, 0.2);
      if (s === 8) I.tuba(E, ch[2] - 12, t, 0.22, 0.18);
      if (lead) I.brass(E, lead.n + 12, t, lead.d, 0.1);
    }
  },
  // Chovena / música beniana: flautas sobre bombo y caja en marcha
  amazonia: {
    steps: 16, stepDur: 0.13, root: 50, scale: PENTA_MAJ,
    prog: [[0, 'M'], [7, 'M'], [0, 'M'], [5, 'M']],
    A: [[0, 5, 2], [2, 6, 2], [4, 7, 2], [6, 6, 2], [8, 5, 2], [10, 4, 2], [12, 5, 4], [16, 7, 2], [18, 8, 2], [20, 7, 2], [22, 6, 2], [24, 5, 6], [30, 4, 2]],
    B: [[0, 8, 4], [4, 7, 2], [6, 6, 2], [8, 5, 4], [12, 4, 4], [16, 5, 2], [18, 4, 2], [20, 3, 2], [22, 4, 2], [24, 5, 8]],
    play(E, s, b, t, ch, lead) {
      if (s % 4 === 0) I.bombo(E, t, s === 0 ? 0.75 : 0.5);
      if (s % 4 === 2) I.caja(E, t, 0.18);
      I.shaker(E, t, s % 2 ? 0.03 : 0.05);
      if (s === 0 || s === 8) I.guitar(E, ch, t, 0.06, s === 8);
      if (s === 0) I.bass(E, ch[0] - 12, t, 0.5, 0.18);
      if (lead) { I.flute(E, lead.n + 12, t, lead.d, 0.11); I.flute(E, lead.n + 24, t, lead.d, 0.03); }
    }
  },
  // Huayño del altiplano: quena y charango, ritmo largo-corto-corto
  uyuni: {
    steps: 16, stepDur: 0.15, root: 57, scale: PENTA_MIN,
    prog: [[0, 'm'], [3, 'M'], [10, 'M'], [0, 'm']],
    A: [[0, 7, 4], [4, 6, 2], [6, 5, 2], [8, 6, 6], [14, 5, 2], [16, 4, 4], [20, 3, 2], [22, 4, 2], [24, 5, 8]],
    B: [[0, 5, 2], [2, 6, 2], [4, 7, 4], [8, 8, 4], [12, 7, 4], [16, 6, 2], [18, 5, 2], [20, 4, 4], [24, 5, 8]],
    play(E, s, b, t, ch, lead) {
      const h = s % 8;
      if (h === 0) I.bombo(E, t, 0.55);
      if (h === 4 || h === 6) I.caja(E, t, 0.12);
      if (h === 0 || h === 4 || h === 6) I.charango(E, ch, t, 0.05, h === 6);
      if (s === 0) I.bass(E, ch[0] - 12, t, 0.9, 0.16);
      if (lead) I.quena(E, lead.n + 12, t, lead.d, 0.12);
    }
  },
  // Morenada paceña: pesada, con matraca, bombo y banda de bronces
  lapaz: {
    steps: 16, stepDur: 0.16, root: 52, scale: MINOR,
    prog: [[0, 'm'], [5, 'm'], [7, '7'], [0, 'm']],
    A: [[0, 4, 3], [3, 3, 1], [4, 2, 4], [8, 4, 3], [11, 5, 1], [12, 4, 4], [16, 7, 3], [19, 6, 1], [20, 5, 4], [24, 4, 8]],
    B: [[0, 2, 3], [3, 3, 1], [4, 4, 4], [8, 3, 3], [11, 2, 1], [12, 1, 4], [16, 0, 4], [20, -1, 4], [24, 0, 8]],
    play(E, s, b, t, ch, lead) {
      if (s === 0 || s === 8) I.bombo(E, t, 0.95);
      if (s === 6 || s === 14) I.bombo(E, t, 0.35);
      if (s === 4 || s === 12) I.matraca(E, t, 0.13);
      if (s === 2 || s === 10) I.caja(E, t, 0.15);
      if (s === 0) I.tuba(E, ch[0] - 12, t, 0.5, 0.24);
      if (s === 8) I.tuba(E, ch[2] - 24, t, 0.5, 0.22);
      if (s === 4 || s === 12) I.brass(E, ch[1], t, 0.18, 0.05);
      if (lead) { I.brass(E, lead.n + 12, t, lead.d, 0.1); I.brass(E, lead.n + 7, t, lead.d, 0.04); }
    }
  },
  // Sikuri del lago: sikus en contrapunto (ira y arca) y bombo grande
  titicaca: {
    steps: 16, stepDur: 0.15, root: 50, scale: PENTA_MIN,
    prog: [[0, 'm'], [3, 'M'], [0, 'm'], [10, 'M']],
    A: [[0, 5, 2], [2, 6, 2], [4, 7, 2], [6, 6, 2], [8, 5, 4], [12, 4, 4], [16, 5, 2], [18, 4, 2], [20, 3, 2], [22, 4, 2], [24, 5, 8]],
    B: [[0, 7, 2], [2, 8, 2], [4, 9, 4], [8, 8, 2], [10, 7, 2], [12, 6, 4], [16, 7, 2], [18, 6, 2], [20, 5, 4], [24, 5, 8]],
    play(E, s, b, t, ch, lead) {
      if (s % 4 === 0) I.bombo(E, t, s === 0 ? 0.9 : 0.6);
      if (s % 4 === 2) I.shaker(E, t, 0.04);
      if (lead) {
        // contrapunto: las notas se alternan entre dos voces y se duplican a la octava y la quinta
        const ira = Math.floor(s / 2) % 2 === 0;
        I.siku(E, lead.n + 12, t, lead.d, ira ? 0.12 : 0.1);
        I.siku(E, lead.n, t, lead.d, 0.06);
        I.siku(E, lead.n + 5, t, lead.d, 0.035);
      }
    }
  },
  // Cueca cochabambina (6/8): guitarra y charango con hemiola, violín y palmas
  cochabamba: {
    steps: 12, stepDur: 0.12, root: 60, scale: MAJOR,
    prog: [[0, 'M'], [5, 'M'], [7, '7'], [0, 'M']],
    A: [[0, 4, 2], [2, 5, 2], [4, 6, 2], [6, 7, 4], [10, 6, 2], [12, 5, 3], [15, 4, 3], [18, 2, 6]],
    B: [[0, 7, 3], [3, 6, 3], [6, 5, 2], [8, 4, 2], [10, 3, 2], [12, 2, 4], [16, 1, 2], [18, 0, 6]],
    play(E, s, b, t, ch, lead) {
      const accents = b % 2 === 0 ? [0, 6] : [0, 4, 8];
      if (accents.includes(s)) { I.guitar(E, ch, t, 0.08, false); I.clap(E, t, 0.12); }
      if (s % 2 === 1) I.charango(E, ch, t, 0.03, true);
      if (s === 0) I.bass(E, ch[0] - 12, t, 0.6, 0.16);
      if (s === 6) I.bombo(E, t, 0.35);
      if (lead) I.violin(E, lead.n + 12, t, lead.d, 0.09);
    }
  },
  // Bailecito chuquisaqueño (6/8): elegante, guitarra arpegiada, piano y violín
  sucre: {
    steps: 12, stepDur: 0.13, root: 55, scale: MAJOR,
    prog: [[0, 'M'], [9, 'm'], [2, 'm'], [7, '7']],
    A: [[0, 2, 3], [3, 3, 1], [4, 4, 2], [6, 5, 4], [10, 4, 2], [12, 3, 3], [15, 2, 3], [18, 1, 6]],
    B: [[0, 4, 3], [3, 5, 1], [4, 6, 2], [6, 7, 4], [10, 6, 2], [12, 5, 2], [14, 4, 2], [16, 3, 2], [18, 2, 6]],
    play(E, s, b, t, ch, lead) {
      if (s % 2 === 0) I.pluck(E, ch[(s / 2) % ch.length] + (s >= 6 ? 12 : 0), t, 0.05, 2200, 0.5);
      if (s === 0 || s === 6) I.piano(E, ch.map((n) => n + 12), t, 0.03);
      if (s === 0) I.bass(E, ch[0] - 12, t, 0.7, 0.15);
      if (s === 6) I.caja(E, t, 0.06);
      if (lead) I.violin(E, lead.n + 12, t, lead.d, 0.08);
    }
  },
  // Tinku potosino: rasgueo de charango intenso, bombo fuerte y quena aguda
  potosi: {
    steps: 16, stepDur: 0.115, root: 57, scale: PENTA_MIN,
    prog: [[0, 'm'], [0, 'm'], [10, 'M'], [0, 'm']],
    A: [[0, 5, 2], [2, 5, 2], [4, 6, 2], [6, 5, 2], [8, 4, 4], [12, 3, 4], [16, 5, 2], [18, 5, 2], [20, 6, 2], [22, 7, 2], [24, 5, 8]],
    B: [[0, 7, 4], [4, 6, 2], [6, 5, 2], [8, 4, 2], [10, 3, 2], [12, 4, 4], [16, 3, 2], [18, 2, 2], [20, 1, 4], [24, 0, 8]],
    play(E, s, b, t, ch, lead) {
      const h = s % 8;
      if (h === 0 || h === 3 || h === 4 || h === 7) I.bombo(E, t, h === 0 ? 0.95 : 0.6);
      I.charango(E, ch, t, h % 2 === 0 ? 0.045 : 0.025, h % 2 === 1);
      if (s === 0 && b % 4 === 0) I.shout(E, t + 0.05, 0.08);
      if (s === 0 || s === 8) I.bass(E, ch[0] - 12, t, 0.4, 0.18, 'sawtooth');
      if (lead) I.quena(E, lead.n + 12, t, lead.d, 0.11);
    }
  },
  // Rueda chapaca (6/8): violín, caja chapaca y quena en terceras
  tarija: {
    steps: 12, stepDur: 0.12, root: 50, scale: MAJOR,
    prog: [[0, 'M'], [7, 'M'], [7, '7'], [0, 'M']],
    A: [[0, 4, 3], [3, 4, 1], [4, 5, 2], [6, 6, 3], [9, 5, 3], [12, 4, 6], [18, 2, 6]],
    B: [[0, 7, 3], [3, 6, 3], [6, 5, 3], [9, 4, 3], [12, 3, 3], [15, 2, 3], [18, 0, 6]],
    play(E, s, b, t, ch, lead) {
      if (s % 3 === 0) I.caja(E, t, s === 0 ? 0.24 : 0.14);
      if (s === 11) { I.caja(E, t, 0.08); I.caja(E, t + 0.04, 0.08); }
      if (s === 0 || s === 6) I.guitar(E, ch, t, 0.05, s === 6);
      if (s === 0) I.bass(E, ch[0] - 12, t, 0.7, 0.16);
      if (lead) { I.violin(E, lead.n + 12, t, lead.d, 0.09); I.quena(E, lead.n + 16, t, lead.d, 0.04); }
    }
  },
  // Barroco misional de Chiquitos: clave, violines y violonchelo
  chiquitania: {
    steps: 16, stepDur: 0.14, root: 57, scale: MINOR,
    prog: [[0, 'm'], [5, 'm'], [10, 'M'], [3, 'M'], [8, 'M'], [2, 'dim'], [7, '7'], [0, 'm']],
    A: [[0, 4, 4], [4, 3, 2], [6, 2, 2], [8, 3, 4], [12, 1, 4], [16, 2, 4], [20, 1, 2], [22, 0, 2], [24, -1, 4], [28, 0, 4]],
    B: [[0, 7, 4], [4, 6, 4], [8, 5, 4], [12, 4, 4], [16, 5, 2], [18, 4, 2], [20, 3, 2], [22, 2, 2], [24, 1, 8]],
    play(E, s, b, t, ch, lead) {
      I.harpsichord(E, ch[s % ch.length] + (s % 8 < 4 ? 12 : 24), t, 0.04);
      if (s % 4 === 0) I.bass(E, ch[0] - 12, t, 0.5, 0.14, 'sawtooth');
      if (lead) { I.violin(E, lead.n + 12, t, lead.d, 0.08); I.violin(E, lead.n + 8, t, lead.d, 0.035); }
    }
  }
};

/** Programa un paso de la canción regional */
export function playRegionalStep(E, song, step, t) {
  const n = song.steps;
  const bar = Math.floor(step / n);
  const s = step % n;
  const [off, q] = song.prog[bar % song.prog.length];
  const ch = chord(song.root + off, q);
  // la melodía ocupa 2 compases; alterna frases A y B
  const phraseLen = n * 2;
  const pStep = step % phraseLen;
  const phrase = Math.floor(step / phraseLen) % 2 === 0 ? song.A : song.B;
  let lead = null;
  for (const [st, d, len] of phrase) {
    if (st === pStep) { lead = { n: deg(song.root, song.scale, d), d: len * song.stepDur * 0.95 }; break; }
  }
  song.play(E, s, bar, t, ch, lead);
}
