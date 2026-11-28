// Validación de los archivos JSON de src/data (npm test)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import personajes from '../../src/data/personajes.json' with { type: 'json' };
import accesorios from '../../src/data/accesorios.json' with { type: 'json' };
import poderes from '../../src/data/poderes.json' with { type: 'json' };
import misiones from '../../src/data/misiones.json' with { type: 'json' };
import logros from '../../src/data/logros.json' with { type: 'json' };

const unicos = (arr) => new Set(arr).size === arr.length;

test('personajes.json: corredores y perseguidores completos', () => {
  const todos = [...personajes.corredores, ...personajes.perseguidores];
  assert.ok(unicos(todos.map((c) => c.id)), 'ids repetidos');
  for (const c of personajes.corredores) {
    for (const k of ['id', 'name', 'price', 'skin', 'hair', 'top', 'bottom', 'shoes']) assert.ok(c[k] !== undefined, `${c.id}.${k}`);
  }
  assert.ok(personajes.corredores.filter((c) => !c.price).length >= 1, 'debe haber al menos un corredor gratis');
});

test('accesorios.json y poderes.json', () => {
  assert.ok(unicos(accesorios.map((a) => a.id)));
  for (const a of accesorios) assert.ok(['head', 'ears', 'back'].includes(a.slot), `${a.id}.slot`);
  assert.equal(poderes.costosMejora.length, poderes.nivelMaximo);
  for (const [id, p] of Object.entries(poderes.poderes)) assert.ok(p.baseDuration > 0 && /^#[0-9a-f]{6}$/i.test(p.color), id);
});

test('misiones.json: cada plantilla tiene texto y meta', () => {
  assert.ok(misiones.length >= 4, 'se necesitan más de 3 misiones');
  assert.ok(unicos(misiones.map((m) => m.type)));
  for (const m of misiones) {
    assert.ok(m.texto && m.stat && m.base > 0, m.type);
    if (!m.fixed) assert.ok(m.texto.includes('{n}'), `${m.type} sin {n}`);
  }
});

test('logros.json: reglas válidas', () => {
  assert.ok(unicos(logros.map((l) => l.id)));
  for (const l of logros) {
    assert.ok(['jugador', 'carrera'].includes(l.regla.de), l.id);
    assert.ok(l.regla.campo && l.regla.min !== undefined && l.reward >= 0, l.id);
  }
});

import premium from '../../src/data/premium.json' with { type: 'json' };

test('premium.json: tienda premium estilo Roblox', () => {
  assert.ok(unicos(premium.efectos.map((e) => e.id)), 'estelas repetidas');
  assert.ok(unicos(premium.potenciadores.map((b) => b.id)), 'potenciadores repetidos');
  for (const b of premium.potenciadores) assert.ok(b.price >= 15 && b.price <= 39, `${b.id}: 15–39 gemas`);
  for (const e of premium.efectos) assert.ok(e.colores.length >= 1 && e.price > 0, e.id);
  assert.equal(premium.vip.price, 199);
  const vip = personajes.corredores.filter((c) => c.moneda === 'gemas');
  assert.ok(vip.length >= 1, 'debe haber personajes premium');
  for (const c of vip) assert.ok(c.price >= 49 && c.price <= 149, `${c.id}: 49–149 gemas`);
});
