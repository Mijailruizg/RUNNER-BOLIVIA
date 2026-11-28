// Pruebas de la rotación infinita de regiones (npm test)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MAPS, MAP_COUNT, SEGMENT_LENGTH, CYCLE_LENGTH, mapState, inTransitionZone, difficultyFor } from '../../src/game/config/maps.js';

const ORDER = ['santacruz', 'amazonia', 'uyuni', 'lapaz', 'titicaca', 'cochabamba', 'sucre', 'potosi', 'tarija', 'chiquitania'];

test('al menos 10 regiones; las 10 originales en el orden pedido', () => {
  // niveles.json puede crecer: un nivel nuevo se agrega solo con datos
  assert.ok(MAP_COUNT >= 10);
  assert.equal(MAP_COUNT, MAPS.length);
  const ids = MAPS.map((m) => m.id).filter((id) => ORDER.includes(id));
  assert.deepEqual(ids, ORDER);
  assert.equal(SEGMENT_LENGTH, 1100);
  assert.equal(CYCLE_LENGTH, MAP_COUNT * 1100);
  assert.equal(new Set(MAPS.map((m) => m.id)).size, MAP_COUNT, 'ids repetidos en niveles.json');
});

test('cada región cambia exactamente cada 1.100 m', () => {
  for (let k = 0; k < 10; k++) {
    assert.equal(mapState(k * 1100).mapIndex, k, `inicio de ${ORDER[k]}`);
    if (k > 0) assert.equal(mapState(k * 1100 - 0.01).mapIndex, k - 1);
  }
});

test('al terminar el último nivel vuelve a Santa Cruz y cuenta el ciclo', () => {
  const s = mapState(CYCLE_LENGTH);
  assert.equal(s.mapIndex, 0);
  assert.equal(s.cycle, 1);
  assert.equal(mapState(CYCLE_LENGTH * 2).cycle, 2);
  assert.equal(mapState(CYCLE_LENGTH + 1100).mapIndex, 1);
});

test('zona segura sin obstáculos alrededor de cada cambio', () => {
  for (let k = 1; k <= MAP_COUNT; k++) {
    const B = k * 1100;
    assert.ok(inTransitionZone(B - 10), `antes de ${B}`);
    assert.ok(inTransitionZone(B + 10), `después de ${B}`);
    assert.ok(!inTransitionZone(B + 300), `lejos de ${B}`);
  }
  assert.ok(!inTransitionZone(100));
});

test('la dificultad crece con la carrera y los ciclos, con límite', () => {
  assert.ok(difficultyFor(0, 0) < difficultyFor(3000, 0));
  assert.ok(difficultyFor(5000, 0) < difficultyFor(5000, 1));
  assert.ok(difficultyFor(1e9, 50) <= 1.3);
});

test('cada región tiene la configuración completa', () => {
  for (const m of MAPS) {
    for (const k of ['name', 'desc', 'sky', 'road', 'tall', 'props', 'obstacles', 'gap', 'particles', 'mechanics', 'music', 'ambient', 'gate']) {
      assert.ok(m[k] !== undefined, `${m.id}.${k}`);
    }
    for (const o of ['low', 'high', 'block', 'mover', 'ramp']) assert.ok(m.obstacles[o], `${m.id}.obstacles.${o}`);
  }
});
