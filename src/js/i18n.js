/* Textos de la interfaz. Los nombres de los cantos quedan en español en ambos idiomas. */
window.I18N = (function () {
  'use strict';

  const ui = {
    es: {
      us: 'Nosotros', them: 'Ellos',
      teamName: 'Nombre del equipo', plus1: 'Sumar 1 punto', undo: 'Deshacer', guide: 'Guía', menu: 'Menú',
      envido: 'Envido', truco: 'Truco', flor: 'Flor',
      malas: 'malas', buenas: 'buenas', points: 'puntos', pts: 'pts',
      whoSang: '¿Quién cantó?', whoSangTruco: '¿Quién cantó el truco?',
      raise: 'Subir el canto', chain: 'Canto', clear: 'Borrar canto',
      ifQuiero: 'Si quiere', ifNo: 'Si no quiere', gets: 'suma',
      quieroWins: 'Quiero · gana', noQuiero: 'No quiero',
      handNote: 'Mano sin truco: sumá 1 con el botón +1.',
      pickCaller: 'Elegí quién cantó',
      calledBy: 'Cantó', quieroWho: 'Quiero · ¿quién ganó?', guideBtn: 'Guía de cantos', helpShort: 'Ayuda',
      pt: 'pt', 
      florTitle: 'Flor', florWins: 'Flor ganada por', florCount: 'Flores en juego',
      achicoTitle: 'Con flor me achico', achicoWho: 'Se achicó', rivalFlores: 'Flores del rival',
      apply: 'Sumar', cancel: 'Cancelar', close: 'Cerrar',
      menuTitle: 'Partida', target: 'Partida a', t30: '30 (15 malas + 15 buenas)', t15: '15',
      florOpt: 'Jugar con flor', florOptHint: 'Muchas mesas juegan sin flor. Se puede cambiar en cualquier momento.',
      newGame: 'Nueva partida', newGameAsk: '¿Empezar una partida nueva? Se pierde la actual.',
      changeTargetAsk: 'Cambiar el tope reinicia la partida. ¿Seguir?',
      history: 'Historial', historyEmpty: 'Todavía no hay puntos.',
      winner: 'Ganó', winnerSub: 'Partida terminada', undoLast: 'Deshacer último', again: 'Nueva partida',
      help: 'Explicaciones', helpHint: 'Muestra qué significa cada canto.',
      guideTitle: 'Guía de cantos',
      what: 'Qué es', answer: 'Se puede contestar', worth: 'Vale',
      sources: 'Reglas según Pagat y Ludoteka. Cada mesa puede variar: acordalo antes de jugar.',
      installTitle: 'Instalar',
      installIos: 'iPhone: Safari → Compartir → Agregar a inicio.',
      installAndroid: 'Android: Chrome → ⋮ → Instalar app.',
      offline: 'Funciona sin internet.',
      saved: 'Guardado en este teléfono.',
      toastAdded: (team, pts, label) => `${team} +${pts} · ${label}`,
    },
    en: {
      us: 'Us', them: 'Them',
      teamName: 'Team name', plus1: 'Add 1 point', undo: 'Undo', guide: 'Guide', menu: 'Menu',
      envido: 'Envido', truco: 'Truco', flor: 'Flor',
      malas: 'malas', buenas: 'buenas', points: 'points', pts: 'pts',
      whoSang: 'Who called it?', whoSangTruco: 'Who called truco?',
      raise: 'Raise the call', chain: 'Call', clear: 'Clear call',
      ifQuiero: 'If accepted', ifNo: 'If refused', gets: 'scores',
      quieroWins: 'Quiero · winner:', noQuiero: 'No quiero',
      handNote: 'A hand with no truco call is worth 1: use the +1 button.',
      pickCaller: 'Pick who called it',
      calledBy: 'Called by', quieroWho: 'Quiero · who won?', guideBtn: 'Guide to the calls', helpShort: 'Help',
      pt: 'pt', 
      florTitle: 'Flor', florWins: 'Flor won by', florCount: 'Flores in play',
      achicoTitle: 'Con flor me achico', achicoWho: 'Backed down', rivalFlores: "Opponents' flores",
      apply: 'Add points', cancel: 'Cancel', close: 'Close',
      menuTitle: 'Game', target: 'Play to', t30: '30 (15 malas + 15 buenas)', t15: '15',
      florOpt: 'Play with flor', florOptHint: 'Many tables play without flor. You can change this any time.',
      newGame: 'New game', newGameAsk: 'Start a new game? The current one is lost.',
      changeTargetAsk: 'Changing the target restarts the game. Continue?',
      history: 'History', historyEmpty: 'No points yet.',
      winner: 'Winner:', winnerSub: 'Game over', undoLast: 'Undo last', again: 'New game',
      help: 'Explanations', helpHint: 'Shows what each call means.',
      guideTitle: 'Guide to the calls',
      what: 'What it is', answer: 'You can answer', worth: 'Worth',
      sources: 'Rules follow Pagat and Ludoteka. Tables differ: agree on the rules before you play.',
      installTitle: 'Install',
      installIos: 'iPhone: Safari → Share → Add to Home Screen.',
      installAndroid: 'Android: Chrome → ⋮ → Install app.',
      offline: 'Works offline.',
      saved: 'Saved on this phone.',
      toastAdded: (team, pts, label) => `${team} +${pts} · ${label}`,
    },
  };

  // Una o dos frases simples por canto. Los términos del juego se dejan en español.
  const calls = {
    es: {
      envido: {
        what: 'Apuesta a quién tiene el mejor envido: los puntos de dos cartas del mismo palo. Se canta en la primera baza.',
        answer: 'Quiero, no quiero, o subir: envido, real envido, falta envido.',
        worth: '2 puntos. Si no quieren, el que cantó suma 1.',
      },
      real: {
        what: 'Un envido más grande. Se puede cantar solo o como subida.',
        answer: 'Quiero, no quiero, o subir a falta envido.',
        worth: '3 puntos, que se suman a lo anterior (envido + real envido = 5). Si no quieren, suma lo ya aceptado, o 1 si era el primer canto.',
      },
      falta: {
        what: 'El envido “a todo o nada”: vale lo que le falta al equipo que va ganando para llegar al tope.',
        answer: 'Solo quiero o no quiero. No se puede subir.',
        worth: '30 menos los puntos del que va ganando (15 menos en partida a 15). Si no quieren, suma lo ya aceptado, o 1 si era el primer canto.',
      },
      truco: {
        what: 'Apuesta a ganar la mano (se juega al mejor de tres bazas). Sube el valor de la mano.',
        answer: 'Quiero, no quiero, o subir a retruco.',
        worth: '2 puntos. Si no quieren, el que cantó suma 1. Sin truco, la mano vale 1.',
      },
      retruco: {
        what: 'Sube el truco a 3. Solo lo puede cantar quien aceptó el truco, y primero tiene que decir “quiero”.',
        answer: 'Quiero, no quiero, o subir a vale cuatro.',
        worth: '3 puntos. Si no quieren, el que cantó suma 2.',
      },
      vale4: {
        what: 'La última subida: la mano vale 4.',
        answer: 'Solo quiero o no quiero.',
        worth: '4 puntos. Si no quieren, el que cantó suma 3.',
      },
      quiero: {
        what: 'Aceptás la apuesta. Se juega y el que gana se lleva los puntos.',
        answer: '—',
        worth: 'Lo que valga el último canto.',
      },
      noquiero: {
        what: 'Rechazás la apuesta. No se juega.',
        answer: '—',
        worth: 'El que cantó suma el valor anterior al último canto (1 si era el primero).',
      },
      flor: {
        what: 'Tener tres cartas del mismo palo. Es opcional: muchas mesas la juegan sin flor. Se canta primero y anula el envido.',
        answer: 'Con flor me achico (te rendís) o con flor quiero.',
        worth: '3 puntos por cada flor cantada. Con flor me achico: los rivales suman 3 por cada flor que tienen, más 1.',
      },
    },
    en: {
      envido: {
        what: 'A side bet on who has the best “envido”: the points from two cards of the same suit. Call it in the first trick.',
        answer: 'Quiero (accept), no quiero (refuse), or raise: envido, real envido, falta envido.',
        worth: '2 points. If refused, the caller scores 1.',
      },
      real: {
        what: 'A bigger envido. You can call it first or as a raise.',
        answer: 'Quiero, no quiero, or raise to falta envido.',
        worth: '3 points, added to earlier bets (envido + real envido = 5). If refused, the caller scores what was already accepted, or 1 if it was the first call.',
      },
      falta: {
        what: 'The all-in envido: it is worth however many points the leading team still needs to reach the target.',
        answer: 'Only quiero or no quiero. It cannot be raised.',
        worth: '30 minus the leader’s score (15 minus in a game to 15). If refused, the caller scores what was already accepted, or 1 if it was the first call.',
      },
      truco: {
        what: 'A bet that you will win the hand (best of three tricks). It raises what the hand is worth.',
        answer: 'Quiero, no quiero, or raise to retruco.',
        worth: '2 points. If refused, the caller scores 1. With no truco call, the hand is worth 1.',
      },
      retruco: {
        what: 'Raises the truco to 3. Only the team that accepted the truco can call it, and they must say “quiero” first.',
        answer: 'Quiero, no quiero, or raise to vale cuatro.',
        worth: '3 points. If refused, the caller scores 2.',
      },
      vale4: {
        what: 'The last raise: the hand is worth 4.',
        answer: 'Only quiero or no quiero.',
        worth: '4 points. If refused, the caller scores 3.',
      },
      quiero: {
        what: 'You accept the bet. It is played and the winner takes the points.',
        answer: '—',
        worth: 'Whatever the last call is worth.',
      },
      noquiero: {
        what: 'You refuse the bet. It is not played.',
        answer: '—',
        worth: 'The caller scores the value before the last call (1 if it was the first).',
      },
      flor: {
        what: 'Holding three cards of the same suit. It is optional: many tables play without it. You call it first and it cancels any envido.',
        answer: 'Con flor me achico (you give up) or con flor quiero.',
        worth: '3 points for each flor called. Con flor me achico: the opponents score 3 for each flor they hold, plus 1.',
      },
    },
  };

  const guideOrder = ['envido', 'real', 'falta', 'truco', 'retruco', 'vale4', 'quiero', 'noquiero', 'flor'];
  const callNames = {
    envido: 'Envido', real: 'Real envido', falta: 'Falta envido', truco: 'Truco', retruco: 'Retruco',
    vale4: 'Vale cuatro', quiero: 'Quiero', noquiero: 'No quiero', flor: 'Flor',
  };

  return { ui, calls, guideOrder, callNames };
})();
