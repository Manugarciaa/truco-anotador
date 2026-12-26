/*
 * Núcleo de puntaje del Truco argentino. Sin DOM ni almacenamiento:
 * funciones puras que se prueban en Node y se cargan igual en el navegador.
 *
 * Reglas: ver doc/01-reglas-y-fuentes.md (Pagat y Ludoteka) y doc/02-decisiones.md.
 * Cadena de envido admitida (decisión del usuario): envido, envido, real envido, falta envido.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Scoring = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const TARGETS = [15, 30];
  const ENVIDO_VALUES = { envido: 2, real: 3 };
  const ENVIDO_NAMES = { envido: 'Envido', real: 'Real envido', falta: 'Falta envido' };
  const MAX_ENVIDOS = 2;
  const TRUCO_NAMES = ['Truco', 'Retruco', 'Vale cuatro'];
  const TRUCO_VALUES = [2, 3, 4];
  const FLOR_POINTS = 3;

  const other = (team) => 1 - team;
  const leader = (scores) => Math.max(scores[0], scores[1]);

  /** Puntos que le faltan al equipo que va ganando para llegar al tope. Mínimo 1. */
  function faltaEnvidoPoints(scores, target) {
    return Math.max(1, target - leader(scores));
  }

  /** ¿Se puede agregar `kind` a la cadena de envido actual? */
  function canRaiseEnvido(chain, kind) {
    if (!ENVIDO_NAMES[kind]) return false;
    const last = chain[chain.length - 1];
    if (last === 'falta') return false; // la falta envido no se puede subir
    if (kind === 'falta') return true;
    if (kind === 'real') return last !== 'real';
    if (last === 'real') return false; // el real envido no se contesta con envido
    return chain.filter((k) => k === 'envido').length < MAX_ENVIDOS;
  }

  /** Valor de la cadena si se dice "quiero". La falta envido reemplaza lo anterior. */
  function envidoAccepted(chain, scores, target) {
    if (!chain.length) throw new Error('Cadena de envido vacía');
    if (chain.includes('falta')) return faltaEnvidoPoints(scores, target);
    return chain.reduce((sum, k) => sum + ENVIDO_VALUES[k], 0);
  }

  /** Valor si se dice "no quiero" al último canto: 1 si fue el primero, si no lo ya aceptado. */
  function envidoRefused(chain) {
    if (!chain.length) throw new Error('Cadena de envido vacía');
    if (chain.length === 1) return 1;
    return chain.slice(0, -1).reduce((sum, k) => sum + ENVIDO_VALUES[k], 0);
  }

  /** Equipo que hizo el último canto; los cantos se alternan entre equipos. */
  function lastCaller(starter, count) {
    return (starter + count - 1) % 2;
  }

  function envidoLabel(chain) {
    return chain.map((k) => ENVIDO_NAMES[k]).join(' + ');
  }

  /**
   * Resuelve un envido. answer: 'quiero' (requiere winner) o 'no'.
   * Devuelve un evento { team, points, label }.
   */
  function resolveEnvido({ chain, starter, answer, winner, scores, target }) {
    const label = envidoLabel(chain);
    if (answer === 'quiero') {
      if (winner !== 0 && winner !== 1) throw new Error('Falta el ganador del envido');
      return { team: winner, points: envidoAccepted(chain, scores, target), label: `${label} (quiero)` };
    }
    return {
      team: lastCaller(starter, chain.length),
      points: envidoRefused(chain),
      label: `${label} (no quiero)`,
    };
  }

  /** level: 1 = Truco, 2 = Retruco, 3 = Vale cuatro. */
  function trucoAccepted(level) {
    return TRUCO_VALUES[level - 1];
  }

  /** Si no quieren: el que cantó suma lo vigente antes de su canto (1, 2 o 3). */
  function trucoRefused(level) {
    return level === 1 ? 1 : TRUCO_VALUES[level - 2];
  }

  function resolveTruco({ level, starter, answer, winner }) {
    const label = TRUCO_NAMES[level - 1];
    if (answer === 'quiero') {
      if (winner !== 0 && winner !== 1) throw new Error('Falta el ganador de la mano');
      return { team: winner, points: trucoAccepted(level), label: `${label} (quiero)` };
    }
    return { team: lastCaller(starter, level), points: trucoRefused(level), label: `${label} (no quiero)` };
  }

  /** Flor ganada: 3 puntos por cada flor anunciada (count = flores en juego). */
  function resolveFlor({ team, count }) {
    return { team, points: FLOR_POINTS * count, label: count > 1 ? `Flor ×${count}` : 'Flor' };
  }

  /** Con flor me achico: los rivales suman 3 por cada flor que tienen, más 1 por el achique. */
  function resolveAchico({ team, rivalFlores }) {
    return {
      team: other(team),
      points: FLOR_POINTS * rivalFlores + 1,
      label: 'Con flor me achico',
    };
  }

  /** Mano sin cantos de truco: 1 punto. */
  function resolveHand({ team }) {
    return { team, points: 1, label: 'Mano' };
  }

  // ---- Estado de la partida: lista de eventos; los puntajes se derivan ----

  function newGame(overrides) {
    return Object.assign({ target: 30, flor: false, names: [null, null], events: [] }, overrides);
  }

  /** Puntajes, ganador y fase (malas/buenas) calculados a partir de los eventos. */
  function derive(state) {
    const scores = [0, 0];
    let winner = null;
    for (const ev of state.events) {
      if (winner !== null) break;
      scores[ev.team] = Math.min(state.target, Math.max(0, scores[ev.team] + ev.points));
      if (scores[ev.team] >= state.target) winner = ev.team;
    }
    return { scores, winner };
  }

  /** Fase de un puntaje en partida a 30: 0–15 malas, 16–30 buenas. Partida a 15: sin fases. */
  function phase(score, target) {
    if (target !== 30) return { name: null, value: score };
    return score <= 15 ? { name: 'malas', value: score } : { name: 'buenas', value: score - 15 };
  }

  function addEvent(state, ev) {
    if (derive(state).winner !== null) return state;
    if (![0, 1].includes(ev.team) || !Number.isInteger(ev.points) || ev.points < 1) {
      throw new Error('Evento inválido');
    }
    return Object.assign({}, state, { events: [...state.events, { team: ev.team, points: ev.points, label: ev.label }] });
  }

  function undo(state) {
    if (!state.events.length) return state;
    return Object.assign({}, state, { events: state.events.slice(0, -1) });
  }

  return {
    TARGETS, ENVIDO_VALUES, ENVIDO_NAMES, TRUCO_NAMES, TRUCO_VALUES, FLOR_POINTS,
    faltaEnvidoPoints, canRaiseEnvido, envidoAccepted, envidoRefused, lastCaller, envidoLabel,
    resolveEnvido, trucoAccepted, trucoRefused, resolveTruco, resolveFlor, resolveAchico, resolveHand,
    newGame, derive, phase, addEvent, undo,
  };
});
