// Prueba automatizada (no forma parte del juego compilado).
// Uso con `npm run dev` abierto, en la consola del navegador:
//   const t = await import('/tests/autopilot.js');
//   t.start();            // inicia una carrera
//   t.run(120);           // simula 120 s de juego a 60 FPS fijos con un bot
//   t.report();           // resumen: distancias, muertes, coste por frame
// El bot solo usa las mismas acciones que un jugador (izquierda, derecha,
// saltar, deslizarse) y sirve para comprobar que siempre existe una ruta.

const LANES = [-2.4, 0, 2.4];
const R = window.__rushland;
const G = R.ui.game;
const sc = G.scene.getScene('Run');

const S = { runs: [], deaths: [], actions: { jump: 0, slide: 0, lane: 0 }, biomes: new Set(), powers: new Set(), frame: [], coins: 0 };

if (!sc.__testWrapped) {
  const orig = sc.die.bind(sc);
  sc.die = (fall) => {
    const d = sc.distance;
    S.deaths.push({
      d: Math.round(d), fall, lane: sc.player.targetLane, y: +sc.player.y.toFixed(2),
      near: sc.world.objects.filter((o) => o.kind === 'obs' && !o.dead && o.az - d < 20 && o.az - d + o.len > -1)
        .map((o) => `${o.type} L${o.lane} z${(o.az - d).toFixed(1)}${o.vz ? ' móvil' : ''}`)
    });
    orig(fall);
  };
  sc.__testWrapped = true;
}

function threat(lane) {
  const P = sc.player, d = sc.distance;
  let best = null;
  for (const o of sc.world.objects) {
    if (o.kind !== 'obs' || o.ramp || o.smashed || o.dead) continue;
    if (Math.abs(o.x - LANES[lane]) > 0.5) continue;
    const z0 = o.az - d;
    if (z0 + o.len < -0.5) continue;
    if (o.platform && P.y >= o.yT - 0.35 && Math.abs(P.x - o.x) < 0.5 && z0 < 0.5) continue;
    const ramped = sc.world.objects.some((r) => r.ramp && !r.dead && Math.abs(r.x - o.x) < 0.5 && Math.abs(r.az + r.len - o.az) < 0.6);
    const z = o.vz ? z0 * (sc.speed / (sc.speed + o.vz)) : z0;
    const t = { type: ramped ? 'ramped' : o.type, z };
    if (!best || t.z < best.z) best = t;
  }
  for (const g of sc.world.gaps) {
    if (Math.abs(g.x - LANES[lane]) > 0.5) continue;
    const z0 = g.az - d;
    if (z0 + g.len < -0.3) continue;
    if (!best || z0 < best.z) best = { type: 'gap', z: z0 };
  }
  return best;
}

const laneScore = (l) => {
  const t = threat(l);
  if (!t) return 999;
  return t.type === 'block' || t.type === 'mover' ? t.z : 400 + t.z;
};

export function start() {
  R.ui.result = null;
  R.ui.screen = 'play';
  R.EventBus.emit("start-run", { charId: R.save.selectedChar, acc: { ...R.save.equipped }, upgrades: { ...R.save.upgrades }, baseMult: 1, pursuerId: R.save.selectedPursuer });
}

export function run(seconds = 60, useBot = true) {
  let t = performance.now();
  let lastAct = -99;
  for (let f = 0; f < seconds * 60; f++) {
    if (sc.mode === 'over') {
      if (R.ui.result) S.runs.push({ d: R.ui.result.distance, coins: R.ui.result.coins, cause: R.ui.result.cause });
      start();
    }
    if (sc.mode === 'play' && useBot) {
      const P = sc.player;
      const sp = sc.speed * (sc.powers.turbo > 0 ? 1.55 : 1);
      S.biomes.add(sc.mapIndex);
      for (const id in sc.powers) if (sc.powers[id] > 0) S.powers.add(id);
      const cur = P.targetLane;
      const th = threat(cur);
      if (th && th.z < sp * 0.5 + 3 && th.z > -0.4) {
        if (th.type === 'block' || th.type === 'mover') {
          if (f - lastAct > 6) {
            const best = [0, 1, 2].filter((l) => l !== cur).sort((a, b) => laneScore(b) - laneScore(a) || Math.abs(a - cur) - Math.abs(b - cur))[0];
            if (laneScore(best) > th.z + 0.5) { sc.act(best < cur ? 'left' : 'right'); S.actions.lane++; lastAct = f; }
          }
        } else if ((th.type === 'low' || th.type === 'gap') && P.grounded && th.z < sp * 0.22 + 0.9) { sc.act('jump'); S.actions.jump++; }
        else if (th.type === 'high' && P.slideT <= 0.15 && th.z < sp * 0.2 + 1.2) { sc.act('slide'); S.actions.slide++; }
      }
    }
    t += 1000 / 60;
    const a = performance.now();
    G.step(t, 1000 / 60);
    S.frame.push(performance.now() - a);
  }
  return { distance: Math.round(sc.distance), mode: sc.mode, deaths: S.deaths.length };
}

export function report() {
  const fm = S.frame.slice().sort((a, b) => a - b);
  const pct = (p) => +(fm[Math.floor(fm.length * p)] || 0).toFixed(2);
  return {
    simulatedSeconds: Math.round(fm.length / 60),
    finishedRuns: S.runs,
    deaths: S.deaths,
    actions: S.actions,
    regionsVisited: [...S.biomes],
    powerupsUsed: [...S.powers],
    cpuMsPerFrame: { avg: +(fm.reduce((a, b) => a + b, 0) / (fm.length || 1)).toFixed(2), p50: pct(0.5), p95: pct(0.95), p99: pct(0.99), max: pct(0.9999) },
    pooledSprites: sc.pool.created
  };
}
