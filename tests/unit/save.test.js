// Pruebas de migración del guardado y de las mejoras (npm test)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { migrateSave, SAVE_VERSION } from '../../src/store/migrate.js';
import { powerDuration, POWERUPS, UPGRADE_MAX } from '../../src/game/config/constants.js';

const OLD_SAVE = {
  version: 1,
  coins: 4321,
  bestScore: 13632,
  bestDistance: 5673,
  selectedChar: 'zuri',
  ownedChars: ['nova', 'kai', 'zuri'],
  ownedAcc: ['cape', 'cap'],
  equipped: { head: 'cap', ears: null, back: 'cape' },
  upgrades: { magnet: 3, shield: 1, boots: 0, turbo: 6, multiplier: 2 },
  history: [{ charId: 'kai', score: 10 }]
};

test('migra la v1 conservando hojas, récords, mejoras y accesorios', () => {
  const { data, notes } = migrateSave(OLD_SAVE);
  assert.equal(data.version, SAVE_VERSION);
  assert.equal(data.coins, 4321);
  assert.equal(data.bestScore, 13632);
  assert.equal(data.bestDistance, 5673);
  assert.deepEqual(data.upgrades, OLD_SAVE.upgrades);
  assert.deepEqual(data.ownedAcc, ['cape', 'cap']);
  assert.deepEqual(data.equipped, OLD_SAVE.equipped);
  assert.ok(notes.length > 0);
});

test('traslada los personajes antiguos a los nuevos corredores', () => {
  const { data } = migrateSave(OLD_SAVE);
  assert.deepEqual(data.ownedChars.sort(), ['evo', 'jhonny', 'martina'].sort());
  assert.equal(data.selectedChar, 'martina');
  assert.equal(data.history[0].charId, 'jhonny');
  assert.equal(data.selectedPursuer, 'rodrigo');
});

test('los corredores gratuitos siempre están disponibles', () => {
  const { data } = migrateSave({ version: 2, ownedChars: [] });
  assert.ok(data.ownedChars.includes('evo'));
  assert.ok(data.ownedChars.includes('jhonny'));
});

test('duración = base × (1 + 0,18 × nivel); nivel 6 = 2,08×', () => {
  for (const id of Object.keys(POWERUPS)) {
    const base = POWERUPS[id].baseDuration;
    assert.equal(powerDuration(id, 0), base);
    assert.ok(Math.abs(powerDuration(id, UPGRADE_MAX) - base * 2.08) < 1e-9);
  }
  assert.equal(UPGRADE_MAX, 6);
  assert.deepEqual(Object.fromEntries(Object.entries(POWERUPS).map(([k, v]) => [k, v.baseDuration])), { magnet: 8, shield: 12, boots: 10, turbo: 5, multiplier: 12 });
});
