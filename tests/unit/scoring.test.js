'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../../src/js/scoring.js');

const reach = (scores, target = 30) => ({ scores, target });

test('falta envido: lo que le falta al líder para 30', () => {
  assert.equal(S.faltaEnvidoPoints([0, 0], 30), 30);
  assert.equal(S.faltaEnvidoPoints([12, 5], 30), 18);
  assert.equal(S.faltaEnvidoPoints([5, 12], 30), 18); // el líder puede ser cualquiera
  assert.equal(S.faltaEnvidoPoints([15, 15], 30), 15);
  assert.equal(S.faltaEnvidoPoints([20, 22], 30), 8);
  assert.equal(S.faltaEnvidoPoints([29, 2], 30), 1);
});

test('falta envido: ejemplo de Pagat (29 puntos, el rival con 17) vale 1', () => {
  assert.equal(S.faltaEnvidoPoints([29, 17], 30), 1);
});

test('falta envido: nunca menos de 1', () => {
  assert.equal(S.faltaEnvidoPoints([30, 3], 30), 1);
});

test('falta envido en partida a 15', () => {
  assert.equal(S.faltaEnvidoPoints([0, 0], 15), 15);
  assert.equal(S.faltaEnvidoPoints([3, 9], 15), 6);
  assert.equal(S.faltaEnvidoPoints([14, 1], 15), 1);
});

test('falta envido aceptado reemplaza lo anterior de la cadena', () => {
  const { scores, target } = reach([12, 5]);
  assert.equal(S.envidoAccepted(['falta'], scores, target), 18);
  assert.equal(S.envidoAccepted(['envido', 'falta'], scores, target), 18);
  assert.equal(S.envidoAccepted(['envido', 'envido', 'real', 'falta'], scores, target), 18);
});

test('falta envido rechazado: 1 si fue el primer canto, si no lo ya aceptado', () => {
  assert.equal(S.envidoRefused(['falta']), 1);
  assert.equal(S.envidoRefused(['envido', 'falta']), 2);
  assert.equal(S.envidoRefused(['real', 'falta']), 3);
  assert.equal(S.envidoRefused(['envido', 'real', 'falta']), 5);
  assert.equal(S.envidoRefused(['envido', 'envido', 'real', 'falta']), 7);
});

test('envido: valores aceptados', () => {
  const a = (chain) => S.envidoAccepted(chain, [0, 0], 30);
  assert.equal(a(['envido']), 2);
  assert.equal(a(['real']), 3);
  assert.equal(a(['envido', 'envido']), 4);
  assert.equal(a(['envido', 'real']), 5);
  assert.equal(a(['envido', 'envido', 'real']), 7);
});

test('envido: valores rechazados (ejemplo de Pagat: envido + real + real, no quiero = 5)', () => {
  assert.equal(S.envidoRefused(['envido']), 1);
  assert.equal(S.envidoRefused(['real']), 1);
  assert.equal(S.envidoRefused(['envido', 'envido']), 2);
  assert.equal(S.envidoRefused(['envido', 'real']), 2);
  assert.equal(S.envidoRefused(['envido', 'envido', 'real']), 4);
});

test('envido: cadenas válidas e inválidas', () => {
  const can = S.canRaiseEnvido;
  assert.ok(can([], 'envido') && can([], 'real') && can([], 'falta'));
  assert.ok(can(['envido'], 'envido') && can(['envido'], 'real') && can(['envido'], 'falta'));
  assert.ok(!can(['envido', 'envido'], 'envido'), 'máximo dos envidos');
  assert.ok(can(['envido', 'envido'], 'real'));
  assert.ok(!can(['real'], 'envido'), 'real no se contesta con envido');
  assert.ok(!can(['envido', 'real'], 'envido'));
  assert.ok(!can(['real'], 'real'), 'un solo real envido');
  assert.ok(can(['real'], 'falta'));
  assert.ok(!can(['falta'], 'envido') && !can(['falta'], 'real') && !can(['falta'], 'falta'), 'la falta no se sube');
  assert.ok(!can([], 'truco'));
});

test('quién suma cuando no quieren: el último que cantó', () => {
  // Empezó el equipo 0: canta 0, sube 1, sube 0...
  assert.equal(S.lastCaller(0, 1), 0);
  assert.equal(S.lastCaller(0, 2), 1);
  assert.equal(S.lastCaller(0, 3), 0);
  assert.equal(S.lastCaller(1, 1), 1);
  assert.equal(S.lastCaller(1, 2), 0);
});

test('resolveEnvido: quiero va al ganador, no quiero al último que cantó', () => {
  const base = { chain: ['envido', 'real'], starter: 0, scores: [3, 4], target: 30 };
  assert.deepEqual(S.resolveEnvido({ ...base, answer: 'quiero', winner: 1 }),
    { team: 1, points: 5, label: 'Envido + Real envido (quiero)' });
  // 0 cantó envido, 1 subió real: si 0 dice no quiero, suma 1 (el que subió) lo aceptado = 2
  assert.deepEqual(S.resolveEnvido({ ...base, answer: 'no' }),
    { team: 1, points: 2, label: 'Envido + Real envido (no quiero)' });
  assert.throws(() => S.resolveEnvido({ ...base, answer: 'quiero' }));
});

test('resolveEnvido: falta envido aceptado usa el puntaje del líder', () => {
  const ev = S.resolveEnvido({ chain: ['falta'], starter: 1, answer: 'quiero', winner: 0, scores: [8, 21], target: 30 });
  assert.equal(ev.points, 9);
  assert.equal(ev.team, 0);
  const no = S.resolveEnvido({ chain: ['falta'], starter: 1, answer: 'no', scores: [8, 21], target: 30 });
  assert.deepEqual([no.team, no.points], [1, 1]);
});

test('truco, retruco y vale cuatro: aceptado y rechazado', () => {
  assert.deepEqual([1, 2, 3].map(S.trucoAccepted), [2, 3, 4]);
  assert.deepEqual([1, 2, 3].map(S.trucoRefused), [1, 2, 3]);
});

test('resolveTruco: el que cantó el último suma lo anterior si no quieren', () => {
  // 0 truco, 1 retruco, 0 vale cuatro; 1 dice no quiero => suma 0 con 3
  assert.deepEqual(S.resolveTruco({ level: 3, starter: 0, answer: 'no' }),
    { team: 0, points: 3, label: 'Vale cuatro (no quiero)' });
  assert.deepEqual(S.resolveTruco({ level: 2, starter: 0, answer: 'no' }),
    { team: 1, points: 2, label: 'Retruco (no quiero)' });
  assert.deepEqual(S.resolveTruco({ level: 1, starter: 1, answer: 'quiero', winner: 0 }),
    { team: 0, points: 2, label: 'Truco (quiero)' });
  assert.throws(() => S.resolveTruco({ level: 1, starter: 0, answer: 'quiero' }));
});

test('flor: 3 por flor; con flor me achico: 3 por flor rival + 1', () => {
  assert.equal(S.resolveFlor({ team: 0, count: 1 }).points, 3);
  assert.equal(S.resolveFlor({ team: 0, count: 2 }).points, 6);
  assert.deepEqual(S.resolveAchico({ team: 0, rivalFlores: 1 }), { team: 1, points: 4, label: 'Con flor me achico' });
  assert.equal(S.resolveAchico({ team: 1, rivalFlores: 2 }).points, 7);
});

test('estado: suma, tope y ganador', () => {
  let g = S.newGame({ target: 30 });
  g = S.addEvent(g, { team: 0, points: 14, label: 'x' });
  assert.deepEqual(S.derive(g), { scores: [14, 0], winner: null });
  g = S.addEvent(g, { team: 0, points: 20, label: 'x' });
  assert.deepEqual(S.derive(g), { scores: [30, 0], winner: 0 }, 'el puntaje se topa en 30');
  const before = g.events.length;
  g = S.addEvent(g, { team: 1, points: 1, label: 'x' });
  assert.equal(g.events.length, before, 'no se suma después de ganar');
});

test('estado: partida a 15 y deshacer', () => {
  let g = S.newGame({ target: 15 });
  g = S.addEvent(g, { team: 1, points: 14, label: 'a' });
  g = S.addEvent(g, { team: 1, points: 1, label: 'b' });
  assert.equal(S.derive(g).winner, 1);
  g = S.undo(g);
  assert.deepEqual(S.derive(g), { scores: [0, 14], winner: null });
  assert.deepEqual(S.derive(S.undo(S.undo(S.undo(g)))), { scores: [0, 0], winner: null });
});

test('estado: eventos inválidos se rechazan', () => {
  const g = S.newGame();
  assert.throws(() => S.addEvent(g, { team: 2, points: 1, label: 'x' }));
  assert.throws(() => S.addEvent(g, { team: 0, points: 0, label: 'x' }));
  assert.throws(() => S.addEvent(g, { team: 0, points: 1.5, label: 'x' }));
});

test('fases malas/buenas', () => {
  assert.deepEqual(S.phase(0, 30), { name: 'malas', value: 0 });
  assert.deepEqual(S.phase(15, 30), { name: 'malas', value: 15 });
  assert.deepEqual(S.phase(16, 30), { name: 'buenas', value: 1 });
  assert.deepEqual(S.phase(30, 30), { name: 'buenas', value: 15 });
  assert.deepEqual(S.phase(9, 15), { name: null, value: 9 });
});

test('un envido que lleva a 30 termina la partida', () => {
  let g = S.newGame({ target: 30 });
  g = S.addEvent(g, { team: 0, points: 27, label: 'x' });
  const ev = S.resolveEnvido({ chain: ['falta'], starter: 1, answer: 'quiero', winner: 0, scores: S.derive(g).scores, target: 30 });
  assert.equal(ev.points, 3);
  g = S.addEvent(g, ev);
  assert.equal(S.derive(g).winner, 0);
});
