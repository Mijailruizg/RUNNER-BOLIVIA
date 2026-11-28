// Poses y animaciones esqueléticas de los personajes.
// Cada animación genera poses continuas en t∈[0,1); el juego las "hornea" en
// fotogramas reales de spritesheet y la interfaz Vue las dibuja en vivo.

const D = {
  bob: 0, y: 0, crouch: 0, rot: 0, sy: 1, lean: 0,
  lL: 0, lR: 0, oL: 0, oR: 0,
  aL: 0.18, bL: -0.15, fL: 1, swL: -1,
  aR: 0.18, bR: -0.15, fR: 1, swR: -1,
  head: 0, hair: 0, fall: 0, slide: 0, blink: 0
};

const NUM_KEYS = Object.keys(D);

function P(o) {
  return Object.assign({}, D, o);
}

function lerpPose(a, b, t) {
  const o = {};
  for (const k of NUM_KEYS) o[k] = a[k] + (b[k] - a[k]) * t;
  return o;
}

const ease = (t) => t * t * (3 - 2 * t);

/** Interpolación entre fotogramas clave [[t, pose], ...] */
function keyframes(t, list) {
  if (t <= list[0][0]) return list[0][1];
  for (let i = 0; i < list.length - 1; i++) {
    const [t0, p0] = list[i];
    const [t1, p1] = list[i + 1];
    if (t >= t0 && t <= t1) return lerpPose(p0, p1, ease((t - t0) / (t1 - t0)));
  }
  return list[list.length - 1][1];
}

function runPose(t, amp = 1) {
  const p = t * Math.PI * 2;
  const s = Math.sin(p);
  const liftR = Math.pow((1 + s) / 2, 1.5);
  const liftL = Math.pow((1 - s) / 2, 1.5);
  const swR = -s; // brazo opuesto a la pierna
  const swL = s;
  return P({
    bob: Math.abs(Math.cos(p)) * 5 * amp,
    lR: liftR * (0.85 + 0.15 * amp),
    lL: liftL * (0.85 + 0.15 * amp),
    oR: s * 1.5,
    oL: -s * 1.5,
    aR: 0.38 + 0.14 * swR * amp, bR: -1.5 - 0.55 * swR * amp, fR: 1 - 0.3 * Math.max(0, swR), swR,
    aL: 0.38 + 0.14 * swL * amp, bL: -1.5 - 0.55 * swL * amp, fL: 1 - 0.3 * Math.max(0, swL), swL,
    rot: s * 0.035 * amp,
    sy: 1 - 0.03 * amp,
    head: -s * 0.03,
    hair: -s,
    crouch: 0.06 * amp
  });
}

export const ANIMS = {
  idle: {
    frames: 8, fps: 8, loop: true, view: 'back',
    gen: (t) => {
      const b = Math.sin(t * Math.PI * 2);
      return P({ bob: b * 1.5, sy: 1 + b * 0.008, aL: 0.16 + b * 0.02, aR: 0.16 + b * 0.02, hair: b * 0.3, head: b * 0.02 });
    }
  },
  idleFront: {
    frames: 8, fps: 8, loop: true, view: 'front', expr: 'smile',
    gen: (t) => {
      const b = Math.sin(t * Math.PI * 2);
      return P({ bob: b * 1.6, sy: 1 + b * 0.01, aL: 0.2 + b * 0.03, aR: 0.62, bR: -2.2, fR: 1, head: b * 0.03, hair: b * 0.3, blink: t > 0.86 && t < 0.97 ? 1 : 0 });
    }
  },
  run: { frames: 10, fps: 16, loop: true, view: 'back', gen: (t) => runPose(t, 1) },
  runFront: { frames: 10, fps: 16, loop: true, view: 'front', expr: 'smile', gen: (t) => runPose(t, 1) },
  sprint: {
    frames: 10, fps: 22, loop: true, view: 'back',
    gen: (t) => {
      const p = runPose(t, 1.45);
      p.sy = 0.95; p.crouch = 0.14; p.hair = p.hair * 1.4 - 0.6;
      p.aL += 0.15; p.aR += 0.15;
      return p;
    }
  },
  jump: {
    frames: 8, fps: 12, loop: false, view: 'back',
    gen: (t) => keyframes(t, [
      [0, P({ crouch: 0.45, sy: 0.92, aL: 0.6, bL: -0.3, aR: 0.6, bR: -0.3, hair: 0.4 })],
      [0.16, P({ bob: 6, sy: 1.06, lL: 0.25, lR: 0.1, aL: 2.5, bL: -0.2, aR: 2.5, bR: -0.2, hair: -0.8 })],
      [0.42, P({ bob: 4, lL: 0.95, lR: 0.95, oL: -3, oR: 3, aL: 1.45, bL: -0.6, aR: 1.45, bR: -0.6, hair: -1, head: -0.05 })],
      [0.7, P({ bob: 2, lL: 0.75, lR: 0.6, aL: 1.2, bL: -0.4, aR: 1.25, bR: -0.4, hair: 0.2 })],
      [1, P({ lL: 0.15, lR: 0.1, aL: 0.95, bL: -0.3, aR: 0.95, bR: -0.3, hair: 0.8 })]
    ])
  },
  land: {
    frames: 4, fps: 18, loop: false, view: 'back',
    gen: (t) => keyframes(t, [
      [0, P({ crouch: 0.5, sy: 0.88, aL: 0.9, bL: -0.4, aR: 0.9, bR: -0.4, hair: 1 })],
      [1, P({ crouch: 0.1, sy: 0.98, aL: 0.4, bL: -1, aR: 0.4, bR: -1, hair: 0.3 })]
    ])
  },
  slide: {
    frames: 6, fps: 14, loop: true, view: 'back',
    gen: (t) => {
      const w = Math.sin(t * Math.PI * 2);
      return P({ slide: 1, crouch: 1, sy: 0.8, lean: w * 1.5, aL: 1.25 + w * 0.08, bL: 0.3, aR: 1.25 - w * 0.08, bR: 0.3, hair: -1 + w * 0.2, head: 0.05, rot: w * 0.02 });
    }
  },
  dodgeLeft: {
    frames: 5, fps: 20, loop: false, view: 'back',
    gen: (t) => {
      const k = Math.sin(t * Math.PI);
      return P({ rot: -0.2 * k, lean: -6 * k, lL: 0.2, lR: 0.55 * k, oL: -4 * k, oR: -6 * k, aL: 0.9 * k + 0.3, bL: -0.5, aR: 0.25, bR: -1.4, hair: 1.2 * k, bob: 2 * k });
    }
  },
  dodgeRight: {
    frames: 5, fps: 20, loop: false, view: 'back',
    gen: (t) => {
      const k = Math.sin(t * Math.PI);
      return P({ rot: 0.2 * k, lean: 6 * k, lR: 0.2, lL: 0.55 * k, oR: 4 * k, oL: 6 * k, aR: 0.9 * k + 0.3, bR: -0.5, aL: 0.25, bL: -1.4, hair: -1.2 * k, bob: 2 * k });
    }
  },
  stumble: {
    frames: 8, fps: 14, loop: false, view: 'back',
    gen: (t) => {
      const w = Math.sin(t * Math.PI * 4);
      const k = Math.sin(t * Math.PI);
      return P({ rot: 0.22 * w * k, crouch: 0.3 * k, sy: 1 - 0.1 * k, lL: 0.6 * Math.max(0, w), lR: 0.6 * Math.max(0, -w), aL: 1.4 + w * 0.9, bL: -0.4, aR: 1.4 - w * 0.9, bR: -0.4, head: 0.15 * w, hair: w, bob: 3 * k });
    }
  },
  hit: {
    frames: 5, fps: 16, loop: false, view: 'back',
    gen: (t) => keyframes(t, [
      [0, P({ sy: 1.06, bob: 4, aL: 2.4, bL: 0.3, aR: 2.4, bR: 0.3, head: 0.25, hair: -1 })],
      [0.5, P({ sy: 0.86, crouch: 0.3, aL: 2.0, bL: 0.6, aR: 2.1, bR: 0.6, head: -0.2, rot: -0.1, hair: 1 })],
      [1, P({ sy: 0.9, crouch: 0.35, aL: 1.7, bL: 0.4, aR: 1.8, bR: 0.4, rot: 0.06, hair: 0.5 })]
    ])
  },
  gameOver: {
    frames: 8, fps: 10, loop: false, view: 'back',
    gen: (t) => keyframes(t, [
      [0, P({ crouch: 0.35, sy: 0.9, aL: 1.7, bL: 0.4, aR: 1.8, bR: 0.4 })],
      [0.35, P({ fall: 0.45, crouch: 0.4, aL: 2.2, bL: 0.2, aR: 2.3, bR: 0.2, rot: 0.08, hair: 1 })],
      [0.7, P({ fall: 0.95, lL: 0.5, lR: 0.4, aL: 2.6, bL: 0.1, aR: 2.5, bR: 0.1, rot: 0.12, hair: 0.4 })],
      [1, P({ fall: 1, lL: 0.4, lR: 0.35, aL: 2.7, bL: 0.1, aR: 2.6, bR: 0.1, rot: 0.1 })]
    ])
  },
  victory: {
    frames: 10, fps: 12, loop: true, view: 'front', expr: 'grin',
    gen: (t) => {
      const h = Math.abs(Math.sin(t * Math.PI * 2));
      const pump = Math.sin(t * Math.PI * 4);
      return P({ y: h * 16, crouch: (1 - h) * 0.25, sy: 0.96 + h * 0.06, lL: h * 0.35, lR: h * 0.35, oL: -3 * h, oR: 3 * h, aL: 2.75 + pump * 0.08, bL: -0.25, aR: 2.75 - pump * 0.08, bR: -0.25, hair: (h - 0.5) * 2, head: pump * 0.04 });
    }
  }
};

// Captura (perseguidores): corre y estira los brazos hacia adelante
ANIMS.capture = {
  frames: 8, fps: 14, loop: true, view: 'back',
  gen: (t) => {
    const p = runPose(t, 0.8);
    const k = Math.sin(t * Math.PI * 2);
    p.aL = 2.35 + k * 0.1; p.bL = -0.25; p.fL = 0.75; p.swL = 1;
    p.aR = 2.35 - k * 0.1; p.bR = -0.25; p.fR = 0.75; p.swR = 1;
    p.crouch = 0.12; p.sy = 0.96;
    return p;
  }
};
ANIMS.captureFront = { ...ANIMS.capture, view: 'front', expr: 'grin' };

/** Animaciones que se hornean en el spritesheet del juego */
export const GAME_ANIMS = ['idle', 'run', 'sprint', 'jump', 'land', 'slide', 'dodgeLeft', 'dodgeRight', 'stumble', 'hit', 'gameOver', 'victory', 'capture'];

export function poseFor(anim, t) {
  const a = ANIMS[anim] || ANIMS.idle;
  const tt = a.loop ? ((t % 1) + 1) % 1 : Math.min(1, Math.max(0, t));
  const pose = a.gen(tt);
  pose.view = a.view;
  pose.expr = a.expr || 'smile';
  return pose;
}
