// Motor de audio 100% sintetizado con Web Audio API: música generativa,
// efectos de sonido y ambientes. No requiere archivos externos.

import { REGIONAL, playRegionalStep } from './regionalMusic.js';

const NOTE = (n) => 440 * Math.pow(2, (n - 69) / 12);

// Progresiones (notas MIDI de las fundamentales)
const SONGS = {
  menu: { bpm: 96, chords: [[57, 60, 64, 67], [53, 57, 60, 64], [48, 52, 55, 59], [55, 59, 62, 65]], lead: [76, 74, 72, 71, 72, 74, 76, 79], drums: 'soft' },
  city: { bpm: 126, chords: [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]], lead: [69, 72, 76, 74, 72, 69, 67, 69], drums: 'full' },
  jungle: { bpm: 122, chords: [[50, 53, 57], [55, 58, 62], [48, 52, 55], [53, 57, 60]], lead: [74, 77, 81, 79, 77, 74, 72, 74], drums: 'tribal' },
  future: { bpm: 132, chords: [[52, 55, 59], [48, 52, 55], [50, 53, 57], [47, 50, 54]], lead: [76, 79, 83, 81, 79, 76, 74, 71], drums: 'full' },
  // Regiones de Bolivia (composiciones originales generadas en tiempo real)
  santacruz: { bpm: 128, chords: [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67]], lead: [72, 76, 79, 76, 74, 72, 74, 76], drums: 'full' },
  amazonia: { bpm: 122, chords: [[50, 53, 57], [55, 58, 62], [48, 52, 55], [53, 57, 60]], lead: [74, 77, 81, 79, 77, 74, 72, 74], drums: 'tribal' },
  uyuni: { bpm: 100, chords: [[57, 62, 64], [55, 60, 62], [53, 57, 62], [55, 59, 64]], lead: [76, 81, 79, 76, 74, 76, 79, 81], drums: 'soft', flute: true },
  lapaz: { bpm: 118, chords: [[57, 60, 64], [55, 59, 62], [53, 57, 60], [52, 55, 59]], lead: [69, 72, 74, 76, 74, 72, 69, 67], drums: 'full', flute: true },
  titicaca: { bpm: 110, chords: [[52, 55, 59], [50, 54, 57], [48, 52, 55], [50, 54, 57]], lead: [76, 79, 81, 83, 81, 79, 76, 74], drums: 'tribal', flute: true },
  cochabamba: { bpm: 126, chords: [[62, 66, 69], [67, 71, 74], [64, 67, 71], [69, 73, 76]], lead: [74, 78, 81, 78, 76, 74, 73, 74], drums: 'full' },
  sucre: { bpm: 112, chords: [[60, 64, 67], [57, 60, 64], [62, 65, 69], [55, 59, 62]], lead: [72, 74, 76, 77, 79, 77, 76, 74], drums: 'soft' },
  potosi: { bpm: 116, chords: [[52, 55, 59], [55, 59, 62], [50, 53, 57], [52, 55, 59]], lead: [64, 67, 69, 71, 69, 67, 64, 62], drums: 'tribal', flute: true },
  tarija: { bpm: 120, chords: [[64, 68, 71], [69, 73, 76], [71, 75, 78], [64, 68, 71]], lead: [76, 80, 83, 80, 78, 76, 75, 76], drums: 'full' },
  chiquitania: { bpm: 116, chords: [[57, 60, 64], [62, 65, 69], [52, 56, 59], [57, 60, 64]], lead: [69, 72, 76, 74, 72, 71, 69, 68], drums: 'soft', baroque: true }
};

// Ambientes por región: ruido base + eventos aleatorios
const AMBIENTS = {
  santacruz: { base: 'traffic', events: ['horn', 'bird'] },
  amazonia: { base: 'forest', events: ['bird', 'insect', 'water'] },
  uyuni: { base: 'wind', events: ['salt'] },
  lapaz: { base: 'traffic', events: ['horn', 'wind'] },
  titicaca: { base: 'water', events: ['gull', 'water'] },
  cochabamba: { base: 'traffic', events: ['bird', 'horn'] },
  sucre: { base: 'calm', events: ['bell', 'bird'] },
  potosi: { base: 'wind', events: ['wind'] },
  tarija: { base: 'forest', events: ['bird', 'insect'] },
  chiquitania: { base: 'forest', events: ['bird', 'insect'] },
  city: { base: 'traffic', events: ['horn'] }
};

class AudioEngine {
  constructor() {
    this.ctx = null;
    this.musicVol = 0.6;
    this.sfxVol = 0.8;
    this.song = null;
    this.step = 0;
    this.nextTime = 0;
    this.timer = null;
    this.coinCombo = 0;
    this.lastCoin = 0;
  }

  /** Debe llamarse tras un gesto del usuario (política de autoplay) */
  unlock() {
    if (this.ctx) {
      if (this.ctx.state !== 'running' && !this.userSuspended) {
        this.ctx.resume();
        this.kick0();
      }
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    // iPhone: que suene aunque el interruptor de silencio esté activado
    try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) { /* nada */ }
    this.ctx = new AC({ latencyHint: 'interactive' });
    const c = this.ctx;
    if (c.state !== 'running') c.resume();
    this.kick0();
    this.master = c.createDynamicsCompressor();
    this.master.threshold.value = -14;
    this.master.ratio.value = 4;
    this.master.connect(c.destination);
    this.musicBus = c.createGain();
    this.sfxBus = c.createGain();
    this.ambBus = c.createGain();
    this.musicBus.connect(this.master);
    this.sfxBus.connect(this.master);
    this.ambBus.connect(this.master);
    this.setMusicVolume(this.musicVol);
    this.setSfxVolume(this.sfxVol);
    // ruido blanco reutilizable
    const len = c.sampleRate * 2;
    this.noise = c.createBuffer(1, len, c.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    if (this.pendingSong) this.playMusic(this.pendingSong);
  }

  /** Reproduce un sonido vacío dentro del gesto: algunos celulares lo exigen para activar el audio */
  kick0() {
    try {
      const c = this.ctx;
      const b = c.createBuffer(1, 1, 22050);
      const s = c.createBufferSource();
      s.buffer = b;
      s.connect(c.destination);
      s.start(0);
    } catch (e) { /* nada */ }
  }

  setMusicVolume(v) {
    this.musicVol = v;
    if (this.musicBus) this.musicBus.gain.setTargetAtTime(v * 0.55, this.ctx.currentTime, 0.05);
  }

  setSfxVolume(v) {
    this.sfxVol = v;
    if (this.sfxBus) {
      this.sfxBus.gain.setTargetAtTime(v * 0.9, this.ctx.currentTime, 0.05);
      this.ambBus.gain.setTargetAtTime(v * 0.35, this.ctx.currentTime, 0.05);
    }
  }

  suspend(on) {
    if (!this.ctx) return;
    this.userSuspended = on;
    if (on) this.ctx.suspend();
    else this.ctx.resume();
  }

  // ------------------------------------------------------------ instrumentos
  env(g, t, a, peak, d, sustain = 0) {
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t + a);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sustain), t + a + d);
  }

  tone(bus, type, freq, t, dur, vol, opts = {}) {
    const c = this.ctx;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (opts.to) o.frequency.exponentialRampToValueAtTime(opts.to, t + (opts.glide || dur));
    if (opts.detune) o.detune.value = opts.detune;
    let node = o;
    if (opts.lp) {
      const f = c.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(opts.lp, t);
      if (opts.lpTo) f.frequency.exponentialRampToValueAtTime(opts.lpTo, t + dur);
      f.Q.value = opts.q || 1;
      o.connect(f);
      node = f;
    }
    node.connect(g);
    g.connect(bus);
    this.env(g, t, opts.a || 0.005, vol, dur);
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  noiseHit(bus, t, dur, vol, type = 'highpass', freq = 6000, opts = {}) {
    const c = this.ctx;
    const s = c.createBufferSource();
    s.buffer = this.noise;
    const f = c.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (opts.to) f.frequency.exponentialRampToValueAtTime(opts.to, t + dur);
    f.Q.value = opts.q || 0.8;
    const g = c.createGain();
    s.connect(f);
    f.connect(g);
    g.connect(bus);
    this.env(g, t, opts.a || 0.002, vol, dur);
    s.start(t, Math.random() * 1.5);
    s.stop(t + dur + 0.05);
  }

  kick(t, v = 0.9) { this.tone(this.musicBus, 'sine', 150, t, 0.28, v, { to: 42, glide: 0.12 }); }
  snare(t, v = 0.4) { this.noiseHit(this.musicBus, t, 0.16, v, 'bandpass', 1800, { q: 0.7 }); this.tone(this.musicBus, 'triangle', 220, t, 0.08, v * 0.5, { to: 160 }); }
  hat(t, v = 0.14, open = false) { this.noiseHit(this.musicBus, t, open ? 0.18 : 0.04, v, 'highpass', 8000); }

  // ------------------------------------------------------------ música
  /** Modo canción externa (YouTube o archivo propio): silencia la música sintetizada */
  setExternal(on) {
    if (on === !!this.external) return;
    this.external = on;
    if (on) {
      const keep = this.requested;
      this.stopMusic();
      this.requested = keep;
    } else if (this.requested) {
      this.playMusic(this.requested);
    }
  }

  playMusic(name) {
    this.requested = name;
    if (this.external) return;
    if (!this.ctx) { this.pendingSong = name; return; }
    const next = REGIONAL[name] || SONGS[name];
    if (this.song === next) return;
    this.song = next;
    this.songName = name;
    this.step = 0;
    this.nextTime = this.ctx.currentTime + 0.08;
    if (!this.timer) this.timer = setInterval(() => this.schedule(), 25);
  }

  stopMusic() {
    this.song = null;
    this.songName = null;
    clearInterval(this.timer);
    this.timer = null;
  }

  schedule() {
    if (!this.song || !this.ctx || this.ctx.state !== 'running') return;
    const song = this.song;
    const regional = !!song.steps;
    const spb = regional ? song.stepDur : 60 / song.bpm / 4; // semicorchea
    while (this.nextTime < this.ctx.currentTime + 0.12) {
      if (regional) playRegionalStep(this, song, this.step, this.nextTime);
      else this.playStep(song, this.step, this.nextTime, spb);
      this.nextTime += spb;
      this.step++;
    }
  }

  playStep(song, step, t, spb) {
    const bar = Math.floor(step / 16) % song.chords.length;
    const s = step % 16;
    const chord = song.chords[bar];
    const M = this.musicBus;
    // batería
    if (song.drums === 'full') {
      if (s % 4 === 0) this.kick(t);
      if (s === 4 || s === 12) this.snare(t);
      if (s % 2 === 1) this.hat(t, 0.1);
      if (s === 14) this.hat(t, 0.12, true);
    } else if (song.drums === 'tribal') {
      if (s === 0 || s === 6 || s === 10) this.kick(t, 0.8);
      if (s === 4 || s === 12) this.snare(t, 0.3);
      if (s % 2 === 0) this.tone(M, 'sine', s % 4 ? 330 : 260, t, 0.09, 0.18, { to: 180 });
      if (s % 4 === 3) this.hat(t, 0.08);
    } else {
      if (s === 0 || s === 10) this.kick(t, 0.5);
      if (s === 8) this.snare(t, 0.15);
      if (s % 4 === 2) this.hat(t, 0.05);
    }
    // bajo
    const root = chord[0] - 12;
    if (song.drums !== 'soft') {
      if (s % 2 === 0) this.tone(M, 'sawtooth', NOTE(s % 8 === 6 ? root + 12 : root), t, spb * 1.6, 0.16, { lp: 900, lpTo: 300, q: 4 });
    } else if (s === 0 || s === 8) {
      this.tone(M, 'triangle', NOTE(root), t, spb * 7, 0.22, { a: 0.02 });
    }
    // pad de acordes
    if (s === 0) {
      for (const n of chord) {
        this.tone(M, 'sawtooth', NOTE(n), t, spb * 15, 0.035, { a: 0.25, lp: 1600, detune: -7 });
        this.tone(M, 'sawtooth', NOTE(n), t, spb * 15, 0.035, { a: 0.25, lp: 1600, detune: 7 });
      }
    }
    // arpegio y melodía
    if (song.drums !== 'soft') {
      if (s % 2 === 0) {
        const n = chord[(s / 2) % chord.length] + 12;
        this.tone(M, 'square', NOTE(n), t, spb * 0.9, 0.04, { lp: 3000 });
      }
      if (bar % 2 === 1 && s % 4 === 0) {
        const n = song.lead[(s / 4 + bar * 2) % song.lead.length];
        if (song.flute) {
          this.tone(M, 'sine', NOTE(n), t, spb * 3.6, 0.11, { a: 0.04 });
          this.noiseHit(M, t, spb * 1.5, 0.015, 'bandpass', NOTE(n) * 2, { q: 6 });
        } else this.tone(M, 'triangle', NOTE(n), t, spb * 3.5, 0.09, { a: 0.01 });
      }
    } else if (song.baroque && s % 2 === 0) {
      const n = chord[(s / 2) % chord.length] + (s % 8 < 4 ? 12 : 24);
      this.tone(M, 'square', NOTE(n), t, spb * 1.2, 0.035, { lp: 2600, lpTo: 900 });
      if (s % 8 === 0) this.tone(M, 'triangle', NOTE(song.lead[(bar * 2 + s / 8) % song.lead.length]), t, spb * 3.6, 0.09);
    } else if (s % 4 === 0) {
      const n = song.lead[(s / 4 + bar * 4) % song.lead.length];
      if (song.flute) this.noiseHit(M, t, spb * 1.2, 0.012, 'bandpass', NOTE(n) * 2, { q: 6 });
      this.tone(M, 'sine', NOTE(n), t, spb * 3.6, 0.12, { a: 0.01 });
      this.tone(M, 'triangle', NOTE(n + 12), t, spb * 1.5, 0.03);
    }
  }

  // ------------------------------------------------------------ ambiente
  ambient(name) {
    if (!this.ctx) return;
    this.stopAmbient();
    const cfg = AMBIENTS[name] || AMBIENTS.city;
    const c = this.ctx;
    const nodes = [];
    const src = c.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    const f = c.createBiquadFilter();
    const g = c.createGain();
    g.gain.value = 0;
    const base = cfg.base;
    if (base === 'traffic') { f.type = 'lowpass'; f.frequency.value = 420; g.gain.setTargetAtTime(0.22, c.currentTime, 1); }
    else if (base === 'forest') { f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 0.4; g.gain.setTargetAtTime(0.2, c.currentTime, 1); }
    else if (base === 'wind') { f.type = 'bandpass'; f.frequency.value = 500; f.Q.value = 0.8; g.gain.setTargetAtTime(0.3, c.currentTime, 1); }
    else if (base === 'water') { f.type = 'lowpass'; f.frequency.value = 700; g.gain.setTargetAtTime(0.24, c.currentTime, 1); }
    else { f.type = 'lowpass'; f.frequency.value = 300; g.gain.setTargetAtTime(0.1, c.currentTime, 1); }
    src.connect(f); f.connect(g); g.connect(this.ambBus);
    src.start();
    nodes.push(src);
    // modulación lenta (viento / oleaje)
    if (base === 'wind' || base === 'water') {
      const lfo = c.createOscillator();
      const lg = c.createGain();
      lfo.frequency.value = base === 'wind' ? 0.15 : 0.3;
      lg.gain.value = base === 'wind' ? 300 : 250;
      lfo.connect(lg); lg.connect(f.frequency);
      lfo.start();
      nodes.push(lfo);
    }
    this.ambNodes = nodes;
    this.ambTimer = setInterval(() => {
      if (!this.ctx || this.ctx.state !== 'running') return;
      const t = this.ctx.currentTime + 0.05;
      const ev = cfg.events[Math.floor(Math.random() * cfg.events.length)];
      const A = this.ambBus;
      if (ev === 'bird') { const b = 1800 + Math.random() * 1600; for (let i = 0; i < 3; i++) this.tone(A, 'sine', b, t + i * 0.09, 0.07, 0.25, { to: b * 1.4 }); }
      else if (ev === 'insect') { for (let i = 0; i < 8; i++) this.tone(A, 'square', 4200, t + i * 0.035, 0.02, 0.03, { lp: 6000 }); }
      else if (ev === 'horn' && Math.random() < 0.6) { this.tone(A, 'square', 392, t, 0.25, 0.05, { lp: 1200 }); this.tone(A, 'square', 494, t, 0.25, 0.04, { lp: 1200 }); }
      else if (ev === 'water') this.noiseHit(A, t, 0.4, 0.1, 'bandpass', 1200, { to: 400 });
      else if (ev === 'gull') { this.tone(A, 'triangle', 1400, t, 0.3, 0.08, { to: 900 }); this.tone(A, 'triangle', 1500, t + 0.35, 0.25, 0.06, { to: 1000 }); }
      else if (ev === 'bell') { for (const fr of [523, 1046, 1568]) this.tone(A, 'sine', fr, t, 2.2, 0.06, { a: 0.005 }); }
      else if (ev === 'wind') this.noiseHit(A, t, 1.6, 0.15, 'bandpass', 600, { to: 1400, a: 0.5 });
      else if (ev === 'salt') this.noiseHit(A, t, 0.3, 0.05, 'highpass', 5000);
    }, 2400);
  }

  /** Lluvia continua (ruido filtrado) */
  setRain(on) {
    if (!this.ctx) return;
    if (on && !this.rainNode) {
      const c = this.ctx;
      const src = c.createBufferSource();
      src.buffer = this.noise; src.loop = true;
      const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1800;
      const g = c.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.35, c.currentTime, 0.8);
      src.connect(f); f.connect(g); g.connect(this.ambBus);
      src.start();
      this.rainNode = { src, g };
    } else if (!on && this.rainNode) {
      const n = this.rainNode;
      n.g.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4);
      setTimeout(() => { try { n.src.stop(); } catch (e) { /* ya detenido */ } }, 1500);
      this.rainNode = null;
    }
  }

  stopAmbient() {
    if (this.ambNodes) this.ambNodes.forEach((n) => { try { n.stop(); } catch (e) { /* ya detenido */ } });
    this.ambNodes = null;
    clearInterval(this.ambTimer);
  }

  // ------------------------------------------------------------ efectos
  sfx(name) {
    if (!this.ctx || this.ctx.state !== 'running') return;
    const t = this.ctx.currentTime + 0.005;
    const B = this.sfxBus;
    switch (name) {
      case 'jump':
        this.tone(B, 'square', 280, t, 0.16, 0.12, { to: 720, lp: 2400 });
        this.noiseHit(B, t, 0.18, 0.08, 'bandpass', 1200, { to: 3000 });
        break;
      case 'superjump':
        this.tone(B, 'square', 200, t, 0.35, 0.12, { to: 1100, lp: 3000 });
        this.tone(B, 'triangle', 400, t + 0.05, 0.3, 0.1, { to: 1600 });
        break;
      case 'slide':
        this.noiseHit(B, t, 0.34, 0.22, 'bandpass', 2400, { to: 500, q: 1.2 });
        break;
      case 'lane':
        this.noiseHit(B, t, 0.1, 0.07, 'bandpass', 2600, { to: 1200 });
        break;
      case 'land':
        this.tone(B, 'sine', 120, t, 0.1, 0.25, { to: 60 });
        break;
      case 'coin': {
        const now = this.ctx.currentTime;
        this.coinCombo = now - this.lastCoin < 0.35 ? Math.min(this.coinCombo + 1, 12) : 0;
        this.lastCoin = now;
        const k = Math.pow(2, this.coinCombo / 24);
        this.tone(B, 'triangle', 988 * k, t, 0.06, 0.13);
        this.tone(B, 'triangle', 1319 * k, t + 0.05, 0.14, 0.12);
        break;
      }
      case 'powerup':
        [0, 4, 7, 12, 16].forEach((n, i) => this.tone(B, 'square', NOTE(72 + n), t + i * 0.055, 0.12, 0.07, { lp: 3500 }));
        break;
      case 'shield':
        this.tone(B, 'sine', 600, t, 0.4, 0.15, { to: 1200 });
        this.tone(B, 'triangle', 900, t + 0.05, 0.4, 0.08, { to: 1800 });
        break;
      case 'shieldBreak':
        this.noiseHit(B, t, 0.4, 0.3, 'highpass', 3000);
        this.tone(B, 'triangle', 1600, t, 0.4, 0.12, { to: 300 });
        break;
      case 'smash':
        this.noiseHit(B, t, 0.3, 0.35, 'lowpass', 1500, { to: 200 });
        this.tone(B, 'square', 180, t, 0.2, 0.12, { to: 60, lp: 800 });
        break;
      case 'stumble':
        this.tone(B, 'sine', 160, t, 0.15, 0.35, { to: 70 });
        this.tone(B, 'square', 420, t + 0.04, 0.2, 0.06, { to: 200, lp: 1500 });
        break;
      case 'crash':
        this.noiseHit(B, t, 0.55, 0.5, 'lowpass', 2500, { to: 120 });
        this.tone(B, 'sine', 110, t, 0.5, 0.6, { to: 35 });
        this.tone(B, 'square', 300, t, 0.18, 0.1, { detune: 30, lp: 2000 });
        break;
      case 'fall':
        this.tone(B, 'sine', 900, t, 0.8, 0.15, { to: 120 });
        break;
      case 'gameover':
        [67, 64, 60, 55].forEach((n, i) => this.tone(B, 'triangle', NOTE(n), t + 0.35 + i * 0.16, 0.3, 0.14));
        break;
      case 'record':
        [60, 64, 67, 72, 76, 79, 84].forEach((n, i) => this.tone(B, 'square', NOTE(n), t + i * 0.07, 0.2, 0.06, { lp: 4000 }));
        break;
      case 'click':
        this.tone(B, 'square', 660, t, 0.05, 0.08, { lp: 3000 });
        this.tone(B, 'sine', 990, t + 0.03, 0.05, 0.06);
        break;
      case 'hover':
        this.tone(B, 'sine', 1400, t, 0.03, 0.03);
        break;
      case 'buy':
        [72, 76, 79, 84].forEach((n, i) => this.tone(B, 'triangle', NOTE(n), t + i * 0.06, 0.15, 0.12));
        this.noiseHit(B, t, 0.2, 0.06, 'highpass', 7000);
        break;
      case 'error':
        this.tone(B, 'square', 200, t, 0.12, 0.08, { lp: 900 });
        this.tone(B, 'square', 150, t + 0.12, 0.18, 0.08, { lp: 900 });
        break;
      case 'biome':
        [60, 67, 72, 79].forEach((n, i) => this.tone(B, 'sine', NOTE(n), t + i * 0.12, 0.6, 0.08, { a: 0.02 }));
        break;
      case 'wind':
        this.noiseHit(B, t, 1.2, 0.25, 'bandpass', 500, { to: 1800, a: 0.2 });
        break;
      case 'splash':
        this.noiseHit(B, t, 0.18, 0.18, 'bandpass', 1400, { to: 600 });
        break;
      case 'go':
        this.tone(B, 'square', NOTE(72), t, 0.1, 0.08, { lp: 3000 });
        this.tone(B, 'square', NOTE(79), t + 0.1, 0.25, 0.08, { lp: 3000 });
        break;
      default:
        break;
    }
  }
}

export const audio = new AudioEngine();
