/*
 * Capa de interfaz de la pizarra. Toda la lógica de puntos vive en scoring.js:
 * acá solo se dibuja el estado y se traducen toques en eventos.
 */
(function () {
  'use strict';

  const S = window.Scoring;
  const { ui: TXT, calls: CALLS, names: NAMES, guideOrder: GUIDE } = window.I18N;
  const KEY = 'truco-anotador:v1';
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const icon = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;

  // ======================= Estado y guardado =======================
  const isGame = (g) =>
    !!g && S.TARGETS.includes(g.target) && typeof g.flor === 'boolean' &&
    Array.isArray(g.names) && g.names.length === 2 && g.names.every((n) => n === null || typeof n === 'string') &&
    Array.isArray(g.events) &&
    g.events.every((e) => (e.team === 0 || e.team === 1) && Number.isInteger(e.points) && e.points > 0 && typeof e.label === 'string');

  function readStore() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && isGame(raw.game) && (raw.lang === 'es' || raw.lang === 'en')) return { game: raw.game, lang: raw.lang, help: !!raw.help };
    } catch (e) { /* sin almacenamiento o datos dañados: se arranca de cero */ }
    const lang = String(navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
    return { game: S.newGame(), lang, help: lang === 'en' };
  }

  let store = readStore();
  let hoja = null;              // estado de la hoja abierta
  const anterior = [null, null]; // para animar el puntaje que sube

  const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* modo privado o lleno */ } };
  const t = (k, ...a) => { const v = TXT[store.lang][k]; return typeof v === 'function' ? v(...a) : v; };
  const equipo = (i) => store.game.names[i] || t(i === 0 ? 'us' : 'them');
  const plural = (n) => `${n} ${n === 1 ? t('pt') : t('pts')}`;

  // ======================= Tantos: cuadrados de cinco, a tiza =======================
  function tantos(score, target) {
    const lado = 42, filas = target === 30 ? 2 : 1;
    const yFila = (r) => (target === 30 ? (r === 0 ? 30 : 112) : 28);
    const alto = target === 30 ? 172 : 100;
    let lit = '', apagado = '', rotulos = '';
    for (let r = 0; r < filas; r++) {
      if (target === 30) {
        rotulos += `<text x="95" y="${r === 0 ? 17 : 99}" text-anchor="middle" fill="currentColor" stroke="none" opacity=".75" style="font:700 17px var(--manuscrita)">${r === 0 ? 'malas' : 'buenas'}</text>`;
      }
      for (let c = 0; c < 3; c++) {
        const cuantos = Math.max(0, Math.min(5, score - (r * 3 + c) * 5));
        const x = 12 + c * 62, y = yFila(r), x2 = x + lado, y2 = y + lado;
        const lados = [[x, y, x2, y], [x2, y, x2, y2], [x2, y2, x, y2], [x, y2, x, y], [x, y2, x2, y]];
        const trazo = (l) => `M${l[0]} ${l[1]}L${l[2]} ${l[3]}`;
        lit += lados.slice(0, cuantos).map(trazo).join('');
        apagado += lados.slice(cuantos).map(trazo).join('');
      }
    }
    return `<svg viewBox="0 0 190 ${alto}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${score}/${target}" fill="none" stroke="currentColor" stroke-width="4.4" stroke-linecap="round">` +
      `<g filter="url(#tiza)">${rotulos}<path d="${apagado}" opacity=".16"/><path d="${lit}"/></g></svg>`;
  }

  // ======================= Pantalla principal =======================
  function render() {
    const g = store.game;
    const d = S.derive(g);
    document.documentElement.lang = store.lang;

    $$('[data-i18n-label]').forEach((el) => el.setAttribute('aria-label', t(el.dataset.i18nLabel)));
    $$('[data-act="lang"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === store.lang)));

    $$('.team').forEach((sec, i) => {
      const nombre = $('.name', sec);
      nombre.placeholder = t(i === 0 ? 'us' : 'them');
      if (document.activeElement !== nombre) nombre.value = g.names[i] || '';
      const num = $('.num', sec);
      num.textContent = d.scores[i];
      if (anterior[i] !== null && d.scores[i] > anterior[i]) { num.classList.remove('sube'); void num.offsetWidth; num.classList.add('sube'); }
      anterior[i] = d.scores[i];
      const f = S.phase(d.scores[i], g.target);
      $('.fase', sec).textContent = f.name ? `${f.value} ${f.name}` : `${t('of')} ${g.target}`;
      $('.tantos', sec).innerHTML = tantos(d.scores[i], g.target);
      $('.mas', sec).disabled = d.winner !== null;
    });

    $('#btn-undo').disabled = g.events.length === 0;
    $('#btn-flor').hidden = !g.flor;
    $('.cantos').classList.toggle('tres', g.flor);
    $$('.canto').forEach((b) => { b.disabled = d.winner !== null; });
    renderGanador(d);
    if (hoja) renderHoja(d);
  }

  function renderGanador(d) {
    const el = $('#winner');
    if (d.winner === null) { el.hidden = true; el.innerHTML = ''; return; }
    const w = d.winner, antes = el.hidden;
    el.hidden = false;
    const color = w === 0 ? 'var(--sol)' : 'var(--celeste)';
    el.innerHTML = `<div class="final">
      <svg class="filete" aria-hidden="true"><use href="#i-filete"/></svg>
      <h1>${esc(t('winnerPre'))}<span style="--c:${color}">${esc(equipo(w))}</span>${esc(t('winnerPost'))}</h1>
      <div class="marcador">${d.scores[0]} – ${d.scores[1]}</div>
      <div class="filas">
        <button type="button" class="fila" data-act="undo"><span>${esc(t('undoLast'))}</span></button>
        <button type="button" class="aplicar" data-act="restart">${esc(t('again'))}</button>
      </div></div>`;
    if (antes && navigator.vibrate) navigator.vibrate([60, 40, 120]);
  }

  // ======================= Hojas =======================
  function abrir(kind) {
    if (kind === 'envido') hoja = { kind, starter: null, chain: [] };
    else if (kind === 'truco') hoja = { kind, starter: null, level: 0 };
    else if (kind === 'flor') hoja = { kind, mode: 'flor', team: null, count: 1, rival: 1 };
    else hoja = { kind };
    $('#velo').hidden = false;
    $('#hoja').hidden = false;
    $('#hoja').scrollTop = 0;
    render();
  }

  function cerrar() {
    hoja = null;
    $('#velo').hidden = true;
    $('#hoja').hidden = true;
  }

  const cabecera = (titulo, conAyuda) => `<div class="cab"><h2>${esc(titulo)}</h2><div class="botones">
    ${conAyuda ? `<button type="button" class="redondo" data-act="help" aria-pressed="${store.help}" aria-label="${esc(t('info'))}">${icon('i-info')}</button>` : ''}
    <button type="button" class="redondo" data-act="close" aria-label="${esc(t('close'))}">${icon('i-cerrar')}</button></div></div>`;

  const rotulo = (txt) => `<div class="rotulo">${esc(txt)}</div>`;

  const elegirEquipo = (sel, act, titulo) =>
    `${titulo ? rotulo(titulo) : ''}<div class="pastillas">${[0, 1].map((i) =>
      `<button type="button" class="pastilla t${i}${sel === i ? ' on' : ''}" data-act="${act}" data-team="${i}">${esc(equipo(i))}</button>`).join('')}</div>`;

  function migas(claves, starter) {
    if (!claves.length) return '';
    return `<div class="migas">${claves.map((k, i) => {
      const quien = starter === null ? '' : ` t${S.lastCaller(starter, i + 1)}`;
      return `${i ? '<span class="sep">›</span>' : ''}<span class="miga${quien}">${esc(NAMES[k])}</span>`;
    }).join('')}</div>`;
  }

  function explicacion(clave) {
    const c = CALLS[store.lang][clave];
    return `<div class="nota"><h3>${esc(NAMES[clave])}</h3><p>${esc(c.what)}</p>
      <p><b>${esc(t('answer'))}:</b> ${esc(c.answer)}</p><p><b>${esc(t('worth'))}:</b> ${esc(c.worth)}</p></div>`;
  }

  // Dos botones con el equipo y los puntos, más "No quiero".
  function resultado(acepta, rechaza, quienRechaza, sabeQuien) {
    return `${rotulo(t('quieroWho'))}<div class="resultado">${[0, 1].map((i) =>
      `<button type="button" class="gana t${i}" data-act="quiero" data-team="${i}" aria-label="Quiero, ${esc(equipo(i))} +${acepta}">
        <span class="quien">${esc(equipo(i))}</span><span class="cuanto">+${acepta}</span></button>`).join('')}</div>
      <button type="button" class="no" data-act="no" ${sabeQuien ? '' : 'disabled'}>${esc(t('noQuiero'))}${sabeQuien ? ` <b>+${rechaza} ${esc(equipo(quienRechaza))}</b>` : ''}</button>
      ${sabeQuien ? '' : `<p class="aclara">${esc(t('pickCaller'))}</p>`}`;
  }

  function renderHoja(d) {
    const g = store.game;
    let h = '';

    if (hoja.kind === 'envido') {
      const cadena = hoja.chain;
      const falta = S.faltaEnvidoPoints(d.scores, g.target);
      h += cabecera(NAMES.envido, true) + elegirEquipo(hoja.starter, 'starter', t('calledBy')) + migas(cadena, hoja.starter);
      h += rotulo(t('call')) + `<div class="fichas">${['envido', 'real', 'falta'].map((k) =>
        `<button type="button" class="ficha" data-act="chain" data-kind="${k}" ${S.canRaiseEnvido(cadena, k) ? '' : 'disabled'}>
          <span class="grande">${k === 'falta' ? falta : '+' + S.ENVIDO_VALUES[k]}</span><span class="nombre">${esc(NAMES[k])}</span></button>`).join('')}</div>`;
      if (cadena.length) {
        const conocido = hoja.starter !== null;
        h += resultado(S.envidoAccepted(cadena, d.scores, g.target), S.envidoRefused(cadena), conocido ? S.lastCaller(hoja.starter, cadena.length) : null, conocido);
        h += `<button type="button" class="enlace" data-act="clear">${esc(t('clear'))}</button>`;
      }
      if (store.help) h += explicacion(cadena.length ? cadena[cadena.length - 1] : 'envido');
    }

    if (hoja.kind === 'truco') {
      const nivel = hoja.level, claves = ['truco', 'retruco', 'vale4'];
      h += cabecera(NAMES.truco, true) + elegirEquipo(hoja.starter, 'starter', t('calledBy')) + migas(claves.slice(0, nivel), hoja.starter);
      h += rotulo(t('call')) + `<div class="fichas">${claves.map((k, i) =>
        `<button type="button" class="ficha" data-act="level" data-level="${i + 1}" ${i === nivel ? '' : 'disabled'}>
          <span class="grande">${S.TRUCO_VALUES[i]}</span><span class="nombre">${esc(NAMES[k])}</span></button>`).join('')}</div>`;
      if (nivel > 0) {
        const conocido = hoja.starter !== null;
        h += resultado(S.trucoAccepted(nivel), S.trucoRefused(nivel), conocido ? S.lastCaller(hoja.starter, nivel) : null, conocido);
        h += `<button type="button" class="enlace" data-act="clear">${esc(t('clear'))}</button>`;
      }
      if (store.help) h += explicacion(nivel > 0 ? claves[nivel - 1] : 'truco');
    }

    if (hoja.kind === 'flor') {
      const flor = hoja.mode === 'flor';
      const n = flor ? hoja.count : hoja.rival;
      const pts = S.FLOR_POINTS * n + (flor ? 0 : 1);
      const gana = hoja.team === null ? null : (flor ? hoja.team : 1 - hoja.team);
      h += cabecera(NAMES.flor, true);
      h += `<div class="pastillas">
        <button type="button" class="pastilla neutra${flor ? ' on' : ''}" data-act="flormode" data-mode="flor">${esc(t('florTab'))}</button>
        <button type="button" class="pastilla neutra${!flor ? ' on' : ''}" data-act="flormode" data-mode="achico">${esc(t('achicoTab'))}</button></div>`;
      h += elegirEquipo(hoja.team, 'floteam', flor ? t('florWho') : t('achicoWho'));
      h += rotulo(flor ? t('florCount') : t('rivalCount')) +
        `<div class="contadores">${[1, 2, 3].map((k) => `<button type="button" class="contador${n === k ? ' on' : ''}" data-act="flocount" data-n="${k}">${k}</button>`).join('')}</div>`;
      h += `<button type="button" class="aplicar" data-act="florapply" ${gana === null ? 'disabled' : ''}>+${pts}${gana === null ? '' : ' · ' + esc(equipo(gana))}</button>`;
      if (store.help) h += explicacion('flor');
    }

    if (hoja.kind === 'menu') {
      h += cabecera(t('game'), false);
      h += rotulo(t('playTo')) + `<div class="pastillas">${S.TARGETS.slice().reverse().map((v) =>
        `<button type="button" class="pastilla neutra${g.target === v ? ' on' : ''}" data-act="target" data-target="${v}">${v}</button>`).join('')}</div>`;
      h += `<div class="filas">
        <button type="button" class="fila" data-act="toggleflor" aria-pressed="${g.flor}"><span>${esc(t('withFlor'))}</span><span class="interruptor"></span></button>
        <button type="button" class="fila" data-act="help" aria-pressed="${store.help}"><span>${esc(t('explain'))}</span><span class="interruptor"></span></button>
        <button type="button" class="fila" data-act="guide"><span>${esc(t('guide'))}</span><span>›</span></button>
        <button type="button" class="fila peligro" data-act="newgame">${esc(t('newGame'))}</button></div>`;
      h += rotulo(t('history'));
      h += g.events.length
        ? `<ul class="historial">${g.events.slice().reverse().map((e) => `<li class="t${e.team}"><span>${esc(equipo(e.team))} · ${esc(e.label)}</span><span>+${e.points}</span></li>`).join('')}</ul>`
        : `<p class="aclara">${esc(t('noHistory'))}</p>`;
      h += `<p class="pie">${esc(t('saved'))}</p>`;
    }

    if (hoja.kind === 'guide') {
      h += cabecera(t('guide'), false) + GUIDE.map(explicacion).join('') + `<p class="pie">${esc(t('footnote'))}</p>`;
    }

    $('#hoja-cuerpo').innerHTML = h;
  }

  // ======================= Acciones =======================
  function avisar(msg) {
    const el = $('#aviso');
    el.textContent = msg;
    el.classList.add('on');
    clearTimeout(avisar.id);
    avisar.id = setTimeout(() => el.classList.remove('on'), 1800);
  }

  function sumar(ev) {
    store.game = S.addEvent(store.game, ev);
    persist();
    cerrar();
    render();
    if (S.derive(store.game).winner === null) avisar(t('toast', equipo(ev.team), ev.points, ev.label));
    if (navigator.vibrate) navigator.vibrate(15);
  }

  function resolver(answer, winner) {
    const d = S.derive(store.game);
    if (hoja.kind === 'envido') {
      sumar(S.resolveEnvido({ chain: hoja.chain, starter: hoja.starter, answer, winner, scores: d.scores, target: store.game.target }));
    } else {
      sumar(S.resolveTruco({ level: hoja.level, starter: hoja.starter, answer, winner }));
    }
  }

  function reiniciar(confirmar) {
    const g = store.game;
    if (confirmar && g.events.length && !window.confirm(t('confirmNew'))) return;
    store.game = S.newGame({ target: g.target, flor: g.flor, names: g.names });
    persist(); cerrar(); render();
  }

  const ACCIONES = {
    lang(el) { store.lang = el.dataset.lang; store.help = store.lang === 'en'; persist(); render(); },
    undo() { store.game = S.undo(store.game); persist(); render(); },
    plus(el) {
      store.game = S.addEvent(store.game, S.resolveHand({ team: Number(el.dataset.team) }));
      persist(); render();
      if (navigator.vibrate) navigator.vibrate(10);
    },
    open(el) { abrir(el.dataset.sheet); },
    menu() { abrir('menu'); },
    guide() { abrir('guide'); },
    close() { cerrar(); },
    help() { store.help = !store.help; persist(); render(); },
    starter(el) { hoja.starter = Number(el.dataset.team); render(); },
    chain(el) { if (S.canRaiseEnvido(hoja.chain, el.dataset.kind)) { hoja.chain = [...hoja.chain, el.dataset.kind]; render(); } },
    level(el) { hoja.level = Number(el.dataset.level); render(); },
    clear() { hoja.chain = []; hoja.level = 0; render(); },
    quiero(el) { resolver('quiero', Number(el.dataset.team)); },
    no() { if (hoja.starter !== null) resolver('no'); },
    flormode(el) { hoja.mode = el.dataset.mode; render(); },
    floteam(el) { hoja.team = Number(el.dataset.team); render(); },
    flocount(el) { const n = Number(el.dataset.n); if (hoja.mode === 'flor') hoja.count = n; else hoja.rival = n; render(); },
    florapply() {
      if (hoja.team === null) return;
      sumar(hoja.mode === 'flor'
        ? S.resolveFlor({ team: hoja.team, count: hoja.count })
        : S.resolveAchico({ team: hoja.team, rivalFlores: hoja.rival }));
    },
    target(el) {
      const target = Number(el.dataset.target), g = store.game;
      if (target === g.target) return;
      if (g.events.length && !window.confirm(t('confirmTarget'))) return;
      store.game = S.newGame({ target, flor: g.flor, names: g.names });
      persist(); render();
    },
    toggleflor() { store.game = Object.assign({}, store.game, { flor: !store.game.flor }); persist(); render(); },
    newgame() { reiniciar(true); },
    restart() { reiniciar(false); },
  };

  document.addEventListener('click', (e) => {
    if (e.target.id === 'velo') { cerrar(); return; }
    const el = e.target.closest('[data-act]');
    if (el && ACCIONES[el.dataset.act]) ACCIONES[el.dataset.act](el);
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && hoja) cerrar(); });

  $$('.team .name').forEach((input, i) => {
    input.addEventListener('input', () => {
      const names = store.game.names.slice();
      names[i] = input.value.trim() ? input.value : null;
      store.game = Object.assign({}, store.game, { names });
      persist();
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
  });

  // ======================= Pantalla encendida y modo sin conexión =======================
  async function mantenerEncendida() {
    try {
      if ('wakeLock' in navigator && document.visibilityState === 'visible') await navigator.wakeLock.request('screen');
    } catch (e) { /* no soportado o denegado: no es crítico */ }
  }
  document.addEventListener('visibilitychange', mantenerEncendida);
  mantenerEncendida();

  if ('serviceWorker' in navigator) window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  render();
})();
