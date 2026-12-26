/*
 * Textos de la pizarra, en español rioplatense (voseo) y en inglés.
 * Los nombres de los cantos no se traducen: son parte del juego.
 * Los valores de puntos salen de doc/01-reglas-y-fuentes.md.
 */
window.I18N = (function () {
  'use strict';

  const ui = {
    es: {
      us: 'Nosotros', them: 'Ellos',
      teamName: 'Nombre del equipo', plus: 'Sumar un punto', undo: 'Deshacer', menu: 'Menú', close: 'Cerrar', info: 'Explicación',
      calledBy: 'Cantó', call: 'Canto', clear: 'Borrar canto', pickCaller: 'Elegí quién cantó',
      quieroWho: 'Quiero. ¿Quién ganó?', noQuiero: 'No quiero',
      florWho: 'Ganó la flor', achicoWho: 'Se achicó', florCount: 'Flores en juego', rivalCount: 'Flores del rival',
      florTab: 'Flor', achicoTab: 'Con flor me achico',
      game: 'Partida', playTo: 'Se juega a', withFlor: 'Con flor', explain: 'Explicaciones', guide: 'Guía de cantos', newGame: 'Nueva partida',
      history: 'Historial', noHistory: 'Todavía no hay puntos.',
      winnerPre: '¡Ganó', winnerPost: '!', undoLast: 'Deshacer el último', again: 'Otra partida',
      confirmNew: '¿Empezar una partida nueva? Se pierde la actual.', confirmTarget: 'Cambiar el tope reinicia la partida. ¿Seguir?',
      what: 'Qué es', answer: 'Se puede contestar', worth: 'Vale',
      footnote: 'Reglas según Pagat y Ludoteka. Cada mesa tiene sus variantes: acordalas antes de jugar.',
      saved: 'Se guarda solo en este teléfono y anda sin internet.',
      pts: 'pts', pt: 'pt', of: 'de',
      toast: (team, n, what) => `${team} +${n} · ${what}`,
    },
    en: {
      us: 'Us', them: 'Them',
      teamName: 'Team name', plus: 'Add one point', undo: 'Undo', menu: 'Menu', close: 'Close', info: 'Explanation',
      calledBy: 'Called by', call: 'Call', clear: 'Clear call', pickCaller: 'Pick who called it',
      quieroWho: 'Quiero. Who won?', noQuiero: 'No quiero',
      florWho: 'Flor won by', achicoWho: 'Backed down', florCount: 'Flores in play', rivalCount: 'Opponents’ flores',
      florTab: 'Flor', achicoTab: 'Con flor me achico',
      game: 'Game', playTo: 'Play to', withFlor: 'Play with flor', explain: 'Explanations', guide: 'Guide to the calls', newGame: 'New game',
      history: 'History', noHistory: 'No points yet.',
      winnerPre: '', winnerPost: ' wins!', undoLast: 'Undo the last one', again: 'Another game',
      confirmNew: 'Start a new game? The current one is lost.', confirmTarget: 'Changing the target restarts the game. Continue?',
      what: 'What it is', answer: 'You can answer', worth: 'Worth',
      footnote: 'Rules follow Pagat and Ludoteka. Every table has its own variants: agree on them before you play.',
      saved: 'Saved on this phone, works offline.',
      pts: 'pts', pt: 'pt', of: 'of',
      toast: (team, n, what) => `${team} +${n} · ${what}`,
    },
  };

  const calls = {
    es: {
      envido: {
        what: 'Apuesta a quién tiene el mejor envido: los puntos de dos cartas del mismo palo. Se canta en la primera baza.',
        answer: 'Quiero, no quiero o subir: envido, real envido o falta envido.',
        worth: '2 puntos. Si no quieren, el que cantó suma 1.',
      },
      real: {
        what: 'Un envido más fuerte. Se puede cantar solo o como subida.',
        answer: 'Quiero, no quiero o subir a falta envido.',
        worth: '3 puntos, que se suman a lo anterior. Si no quieren, suma lo ya aceptado, o 1 si era el primer canto.',
      },
      falta: {
        what: 'El envido a todo o nada: vale lo que le falta al equipo que va ganando para llegar al tope.',
        answer: 'Solo quiero o no quiero. No se puede subir.',
        worth: 'El tope menos los puntos del que va ganando. Si no quieren, suma lo ya aceptado, o 1 si era el primer canto.',
      },
      truco: {
        what: 'Apuesta a ganar la mano, que se juega al mejor de tres bazas. Sube lo que vale la mano.',
        answer: 'Quiero, no quiero o subir a retruco.',
        worth: '2 puntos. Si no quieren, el que cantó suma 1. Sin truco, la mano vale 1.',
      },
      retruco: {
        what: 'Sube el truco a 3. Lo canta el equipo que aceptó el truco, y antes tiene que decir “quiero”.',
        answer: 'Quiero, no quiero o subir a vale cuatro.',
        worth: '3 puntos. Si no quieren, el que cantó suma 2.',
      },
      vale4: {
        what: 'La última subida: la mano pasa a valer 4.',
        answer: 'Solo quiero o no quiero.',
        worth: '4 puntos. Si no quieren, el que cantó suma 3.',
      },
      quiero: {
        what: 'Aceptás la apuesta. Se juega y el que gana se lleva los puntos.',
        answer: '—',
        worth: 'Lo que valga el último canto.',
      },
      noquiero: {
        what: 'Rechazás la apuesta y no se juega.',
        answer: '—',
        worth: 'El que cantó suma lo que valía antes de su último canto, o 1 si fue el primero.',
      },
      flor: {
        what: 'Tres cartas del mismo palo. Es opcional: muchas mesas juegan sin flor. Se canta primero y anula el envido.',
        answer: 'Con flor me achico (te rendís) o con flor quiero.',
        worth: '3 puntos por flor cantada. Si te achicás, los rivales suman 3 por cada flor que tienen, más 1.',
      },
    },
    en: {
      envido: {
        what: 'A side bet on who has the best “envido”: the points of two cards of the same suit. Call it during the first trick.',
        answer: 'Quiero (accept), no quiero (refuse) or raise: envido, real envido or falta envido.',
        worth: '2 points. If refused, the caller scores 1.',
      },
      real: {
        what: 'A stronger envido. You can call it first or as a raise.',
        answer: 'Quiero, no quiero or raise to falta envido.',
        worth: '3 points, added to the earlier calls. If refused, the caller scores what was already accepted, or 1 if it was the first call.',
      },
      falta: {
        what: 'The all-in envido: it is worth however many points the leading team still needs to reach the target.',
        answer: 'Only quiero or no quiero. It cannot be raised.',
        worth: 'The target minus the leader’s score. If refused, the caller scores what was already accepted, or 1 if it was the first call.',
      },
      truco: {
        what: 'A bet that you will win the hand, which is played as best of three tricks. It raises what the hand is worth.',
        answer: 'Quiero, no quiero or raise to retruco.',
        worth: '2 points. If refused, the caller scores 1. With no truco call, the hand is worth 1.',
      },
      retruco: {
        what: 'Raises the truco to 3. The team that accepted the truco calls it, and must say “quiero” first.',
        answer: 'Quiero, no quiero or raise to vale cuatro.',
        worth: '3 points. If refused, the caller scores 2.',
      },
      vale4: {
        what: 'The last raise: the hand is now worth 4.',
        answer: 'Only quiero or no quiero.',
        worth: '4 points. If refused, the caller scores 3.',
      },
      quiero: {
        what: 'You accept the bet. It is played and the winner takes the points.',
        answer: '—',
        worth: 'Whatever the last call is worth.',
      },
      noquiero: {
        what: 'You refuse the bet and it is not played.',
        answer: '—',
        worth: 'The caller scores what it was worth before their last call, or 1 if it was the first.',
      },
      flor: {
        what: 'Three cards of the same suit. It is optional: many tables play without it. You call it first and it cancels any envido.',
        answer: 'Con flor me achico (you give up) or con flor quiero.',
        worth: '3 points per flor called. If you back down, the opponents score 3 for each flor they hold, plus 1.',
      },
    },
  };

  const names = {
    envido: 'Envido', real: 'Real envido', falta: 'Falta envido', truco: 'Truco', retruco: 'Retruco',
    vale4: 'Vale cuatro', quiero: 'Quiero', noquiero: 'No quiero', flor: 'Flor',
  };
  const guideOrder = ['envido', 'real', 'falta', 'truco', 'retruco', 'vale4', 'quiero', 'noquiero', 'flor'];

  return { ui, calls, names, guideOrder };
})();
