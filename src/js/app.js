(function () {
  'use strict';

  const S = window.Scoring;
  const { ui, calls, guideOrder, callNames } = window.I18N;
  const KEY = 'truco-anotador:v1';
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ICON = {
    info: '<svg class="i" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.1"/></svg>',
    close: '<svg class="i" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  };

  // ---------- Persistencia ----------
  function defaultStore() {
    const lang = (navigator.language || 'es').toLowerCase().startsWith('es') ? 'es' : 'en';
    return { game: S.newGame(), lang, help: lang === 'en' };
  }

  function validGame(g) {
    return g && S.TARGETS.includes(g.target) && typeof g.flor === 'boolean' &&
      Array.isArray(g.names) && g.names.length === 2 &&
      g.names.every((n) => n === null || typeof n === 'string') &&
      Array.isArray(g.events) &&
      g.events.every((e) => (e.team === 0 || e.team === 1) && Number.isInteger(e.points) && e.points > 0);
  }

  function load() {
    try {
      const raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && validGame(raw.game) && (raw.lang === 'es' || raw.lang === 'en')) {
        return { game: raw.game, lang: raw.lang, help: !!raw.help };
      }
    } catch (e) { /* almacenamiento no disponible o dañado: se empieza de cero */ }
    return defaultStore();
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* modo privado o lleno */ }
  }

  let store = load();
  let sheet = null;
  const prevScores = [null, null];

  const t = (key, ...args) => {
    const v = ui[store.lang][key];
    return typeof v === 'function' ? v(...args) : v;
  };
  const teamName = (i) => store.game.names[i] || t(i === 0 ? 'us' : 'them');
  const callName = (key) => callNames[key];

  // ---------- Tantos con palitos (estilo tiza) ----------
  // Cada cuadrado son 5 puntos: arriba, derecha, abajo, izquierda y la diagonal.
  function tallySVG(score, target) {
    const sq = 40, gap = 16, pad = 8;
    const rows = target === 30 ? 2 : 1;
    const labelH = target === 30 ? 20 : 0;
    const step = sq + labelH + pad * 2;
    const W = 3 * sq + 2 * gap + pad * 2;
    const H = rows * step;
    let out = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${score}/${target}" fill="none" stroke="currentColor" stroke-width="4.6" stroke-linecap="round"><g filter="url(#chalk)">`;
    for (let r = 0; r < rows; r++) {
      const top = r * step;
      if (target === 30) {
        out += `<text x="${W / 2}" y="${top + 14}" text-anchor="middle" fill="currentColor" stroke="none" font-size="11" font-weight="800" letter-spacing="1.5" opacity=".6">${r === 0 ? 'MALAS' : 'BUENAS'}</text>`;
      }
      for (let c = 0; c < 3; c++) {
        const base = (r * 3 + c) * 5;
        const lit = Math.max(0, Math.min(5, score - base));
        const x = pad + c * (sq + gap);
        const y = top + labelH + pad;
        const segs = [
          [x, y, x + sq, y], [x + sq, y, x + sq, y + sq], [x + sq, y + sq, x, y + sq],
          [x, y + sq, x, y], [x, y + sq, x + sq, y],
        ];
        segs.forEach((s, i) => {
          out += `<line x1="${s[0]}" y1="${s[1]}" x2="${s[2]}" y2="${s[3]}" opacity="${i < lit ? 0.95 : 0.12}"/>`;
        });
      }
    }
    return out + '</g></svg>';
  }

  // ---------- Render principal ----------
  function render() {
    const g = store.game;
    const d = S.derive(g);
    document.documentElement.lang = store.lang;

    document.querySelectorAll('[data-i18n]').forEach((el) => { el.textContent = t(el.dataset.i18n); });
    document.querySelectorAll('[data-i18n-label]').forEach((el) => { el.setAttribute('aria-label', t(el.dataset.i18nLabel)); });
    document.querySelectorAll('[data-act="lang"]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.lang === store.lang)));

    document.querySelectorAll('.team').forEach((sec) => {
      const i = Number(sec.dataset.team);
      const input = $('.name', sec);
      input.placeholder = t(i === 0 ? 'us' : 'them');
      if (document.activeElement !== input) input.value = g.names[i] || '';
      const num = $('.num', sec);
      num.textContent = d.scores[i];
      if (prevScores[i] !== null && prevScores[i] !== d.scores[i] && d.scores[i] > prevScores[i]) {
        num.classList.remove('bump'); void num.offsetWidth; num.classList.add('bump');
      }
      prevScores[i] = d.scores[i];
      const ph = S.phase(d.scores[i], g.target);
      $('.phase', sec).textContent = ph.name ? `${ph.value} ${t(ph.name)}` : `/ ${g.target}`;
      $('.tally', sec).innerHTML = tallySVG(d.scores[i], g.target);
      $('.plus', sec).disabled = d.winner !== null;
    });

    $('#btn-undo').disabled = g.events.length === 0;
    $('#btn-flor').hidden = !g.flor;
    document.querySelectorAll('.call').forEach((b) => { b.disabled = d.winner !== null; });

    renderWinner(d);
    if (sheet) renderSheet(d);
  }

  function confetti(host) {
    const colors = ['#ffc24b', '#6fd3ff', '#f7f2e4', '#7be0a0', '#ff8a7a'];
    for (let i = 0; i < 40; i++) {
      const c = document.createElement('i');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + '%';
      c.style.background = colors[i % colors.length];
      c.style.animationDuration = 2.2 + Math.random() * 2 + 's';
      c.style.animationDelay = Math.random() * 0.8 + 's';
      host.appendChild(c);
    }
  }

  function renderWinner(d) {
    const el = $('#winner');
    if (d.winner === null) { el.hidden = true; el.innerHTML = ''; return; }
    const w = d.winner;
    const wasHidden = el.hidden;
    el.hidden = false;
    el.innerHTML = `<div class="win-card">
      <div class="trophy" aria-hidden="true">🏆</div>
      <h1>${esc(t('winner'))}<br><span style="color:var(--t${w})">${esc(teamName(w))}</span></h1>
      <div class="final">${d.scores[0]} – ${d.scores[1]}</div>
      <div class="rows">
        <button type="button" class="row-btn" data-act="undo">${esc(t('undoLast'))}</button>
        <button type="button" class="row-btn primary" data-act="restart">${esc(t('again'))}</button>
      </div></div>`;
    if (wasHidden) {
      if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) confetti(el);
      if (navigator.vibrate) navigator.vibrate([60, 40, 120]);
    }
  }

  // ---------- Hojas ----------
  function openSheet(kind) {
    if (kind === 'envido') sheet = { kind, starter: null, chain: [] };
    else if (kind === 'truco') sheet = { kind, starter: null, level: 0 };
    else if (kind === 'flor') sheet = { kind, mode: 'flor', team: null, count: 1, rival: 1 };
    else sheet = { kind };
    $('#scrim').hidden = false;
    $('#sheet').hidden = false;
    $('#sheet').scrollTop = 0;
    render();
  }

  function closeSheet() {
    sheet = null;
    $('#scrim').hidden = true;
    $('#sheet').hidden = true;
  }

  function header(title, withHelp) {
    return `<div class="sheet-h"><h2>${esc(title)}</h2><div class="btns">
      ${withHelp ? `<button type="button" class="round${store.help ? ' on' : ''}" data-act="help" aria-pressed="${store.help}" aria-label="${esc(t('helpShort'))}">${ICON.info}</button>` : ''}
      <button type="button" class="round" data-act="close" aria-label="${esc(t('close'))}">${ICON.close}</button></div></div>`;
  }

  function tip(key) {
    const c = calls[store.lang][key];
    return `<div class="tip"><h3>${esc(callName(key))}</h3>
      <p>${esc(c.what)}</p>
      <p><b>${esc(t('answer'))}:</b> ${esc(c.answer)}</p>
      <p><b>${esc(t('worth'))}:</b> ${esc(c.worth)}</p></div>`;
  }

  const seg = (selected, action, label) =>
    `${label ? `<div class="lbl">${esc(label)}</div>` : ''}<div class="seg">${[0, 1].map((i) =>
      `<button type="button" class="pill t${i}${selected === i ? ' on' : ''}" data-act="${action}" data-team="${i}">${esc(teamName(i))}</button>`).join('')}</div>`;

  function crumbs(keys, starter) {
    if (!keys.length) return '';
    return `<div class="crumbs">${keys.map((k, i) => {
      const cls = starter === null ? '' : ` t${S.lastCaller(starter, i + 1)}`;
      return `${i ? '<span class="sep">›</span>' : ''}<span class="crumb${cls}">${esc(callName(k))}</span>`;
    }).join('')}</div>`;
  }

  // Dos botones grandes con el equipo y los puntos + "No quiero".
  function resultHTML(accepted, refused, refusedTeam, starterKnown) {
    return `<div class="lbl">${esc(t('quieroWho'))}</div>
      <div class="result">${[0, 1].map((i) =>
        `<button type="button" class="win t${i}" data-act="quiero" data-team="${i}" aria-label="Quiero, ${esc(teamName(i))} +${accepted}">
          <span class="who2">${esc(teamName(i))}</span><span class="pts">+${accepted}</span></button>`).join('')}</div>
      <button type="button" class="no" data-act="no" ${starterKnown ? '' : 'disabled'}>
        ${esc(t('noQuiero'))}${starterKnown ? ` <b>+${refused} ${esc(teamName(refusedTeam))}</b>` : ''}</button>
      ${starterKnown ? '' : `<p class="hint">${esc(t('pickCaller'))}</p>`}`;
  }

  function renderSheet(d) {
    const body = $('#sheet-body');
    const g = store.game;
    let html = '';

    if (sheet.kind === 'envido') {
      const c = sheet.chain;
      html += header(callName('envido'), true);
      html += seg(sheet.starter, 'starter', t('calledBy'));
      html += crumbs(c, sheet.starter);
      const falta = S.faltaEnvidoPoints(d.scores, g.target);
      html += `<div class="lbl">${esc(t('chain'))}</div><div class="tiles">${['envido', 'real', 'falta'].map((k) =>
        `<button type="button" class="tile" data-act="chain" data-kind="${k}" ${S.canRaiseEnvido(c, k) ? '' : 'disabled'}>
          <span class="big">${k === 'falta' ? falta : '+' + S.ENVIDO_VALUES[k]}</span><span class="nm">${esc(callName(k))}</span></button>`).join('')}</div>`;
      if (c.length) {
        html += resultHTML(S.envidoAccepted(c, d.scores, g.target), S.envidoRefused(c),
          sheet.starter === null ? null : S.lastCaller(sheet.starter, c.length), sheet.starter !== null);
        html += `<button type="button" class="link" data-act="clear">${esc(t('clear'))}</button>`;
      }
      if (store.help) html += tip(c.length ? c[c.length - 1] : 'envido');
    }

    if (sheet.kind === 'truco') {
      const lv = sheet.level;
      const keys = ['truco', 'retruco', 'vale4'];
      html += header(callName('truco'), true);
      html += seg(sheet.starter, 'starter', t('calledBy'));
      html += crumbs(keys.slice(0, lv), sheet.starter);
      html += `<div class="lbl">${esc(t('chain'))}</div><div class="tiles">${keys.map((k, i) =>
        `<button type="button" class="tile" data-act="level" data-level="${i + 1}" ${i === lv ? '' : 'disabled'}>
          <span class="big">${S.TRUCO_VALUES[i]}</span><span class="nm">${esc(callName(k))}</span></button>`).join('')}</div>`;
      if (lv > 0) {
        html += resultHTML(S.trucoAccepted(lv), S.trucoRefused(lv),
          sheet.starter === null ? null : S.lastCaller(sheet.starter, lv), sheet.starter !== null);
        html += `<button type="button" class="link" data-act="clear">${esc(t('clear'))}</button>`;
      }
      if (store.help) html += tip(lv > 0 ? keys[lv - 1] : 'truco');
    }

    if (sheet.kind === 'flor') {
      html += header(callName('flor'), true);
      html += `<div class="seg" style="margin-bottom:6px">
        <button type="button" class="pill${sheet.mode === 'flor' ? ' on' : ''}" style="--c:var(--ink)" data-act="flormode" data-mode="flor">${esc(t('florTitle'))}</button>
        <button type="button" class="pill${sheet.mode === 'achico' ? ' on' : ''}" style="--c:var(--ink)" data-act="flormode" data-mode="achico">${esc(t('achicoTitle'))}</button></div>`;
      const n = sheet.mode === 'flor' ? sheet.count : sheet.rival;
      const pts = sheet.mode === 'flor' ? S.FLOR_POINTS * n : S.FLOR_POINTS * n + 1;
      html += seg(sheet.team, 'floteam', sheet.mode === 'flor' ? t('florWins') : t('achicoWho'));
      html += `<div class="lbl">${esc(sheet.mode === 'flor' ? t('florCount') : t('rivalFlores'))}</div>
        <div class="nums">${[1, 2, 3].map((k) => `<button type="button" class="num-btn${n === k ? ' on' : ''}" data-act="flocount" data-n="${k}">${k}</button>`).join('')}</div>`;
      const who = sheet.team === null ? null : (sheet.mode === 'flor' ? sheet.team : 1 - sheet.team);
      html += `<button type="button" class="apply" data-act="florapply" ${who === null ? 'disabled' : ''}>+${pts}${who === null ? '' : ' · ' + esc(teamName(who))}</button>`;
      if (store.help) html += tip('flor');
    }

    if (sheet.kind === 'menu') {
      html += header(t('menuTitle'), false);
      html += `<div class="lbl">${esc(t('target'))}</div><div class="seg">
        <button type="button" class="pill${g.target === 30 ? ' on' : ''}" style="--c:var(--ink)" data-act="target" data-target="30">30</button>
        <button type="button" class="pill${g.target === 15 ? ' on' : ''}" style="--c:var(--ink)" data-act="target" data-target="15">15</button></div>`;
      html += `<div class="rows">
        <button type="button" class="row-btn" data-act="toggleflor" aria-pressed="${g.flor}"><span>${esc(t('florOpt'))}</span><span class="sw"></span></button>
        <button type="button" class="row-btn" data-act="help" aria-pressed="${store.help}"><span>${esc(t('help'))}</span><span class="sw"></span></button>
        <button type="button" class="row-btn" data-act="guide"><span>${esc(t('guideBtn'))}</span><span>›</span></button>
        <button type="button" class="row-btn danger" data-act="newgame">${esc(t('newGame'))}</button></div>`;
      html += `<div class="lbl">${esc(t('history'))}</div>`;
      html += g.events.length
        ? `<ul class="hist">${g.events.slice().reverse().map((e) =>
          `<li class="t${e.team}"><span>${esc(teamName(e.team))} · ${esc(e.label)}</span><b>+${e.points}</b></li>`).join('')}</ul>`
        : `<p class="note" style="margin-top:0">${esc(t('historyEmpty'))}</p>`;
      html += `<p class="note">${esc(t('offline'))} ${esc(t('saved'))}</p>`;
    }

    if (sheet.kind === 'guide') {
      html += header(t('guideTitle'), false);
      html += guideOrder.map(tip).join('');
      html += `<p class="note">${esc(t('sources'))}</p>`;
    }

    body.innerHTML = html;
  }

  // ---------- Acciones ----------
  function toast(msg) {
    const el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => el.classList.remove('show'), 1800);
  }

  function commit(ev) {
    store.game = S.addEvent(store.game, ev);
    save();
    closeSheet();
    render();
    toast(t('toastAdded', teamName(ev.team), ev.points, ev.label));
    if (navigator.vibrate) navigator.vibrate(15);
  }

  function resolveFromSheet(answer, winner) {
    const d = S.derive(store.game);
    if (sheet.kind === 'envido') {
      commit(S.resolveEnvido({ chain: sheet.chain, starter: sheet.starter, answer, winner, scores: d.scores, target: store.game.target }));
    } else {
      commit(S.resolveTruco({ level: sheet.level, starter: sheet.starter, answer, winner }));
    }
  }

  function newGame(keepAsk) {
    if (keepAsk && store.game.events.length && !window.confirm(t('newGameAsk'))) return;
    store.game = S.newGame({ target: store.game.target, flor: store.game.flor, names: store.game.names });
    save();
    closeSheet();
    render();
  }

  const actions = {
    lang(el) { store.lang = el.dataset.lang; store.help = store.lang === 'en'; save(); render(); },
    undo() { store.game = S.undo(store.game); save(); render(); },
    plus(el) {
      store.game = S.addEvent(store.game, S.resolveHand({ team: Number(el.dataset.team) }));
      save(); render();
      if (navigator.vibrate) navigator.vibrate(10);
    },
    open(el) { openSheet(el.dataset.sheet); },
    menu() { openSheet('menu'); },
    guide() { openSheet('guide'); },
    close() { closeSheet(); },
    help() { store.help = !store.help; save(); render(); },
    starter(el) { sheet.starter = Number(el.dataset.team); render(); },
    chain(el) { if (S.canRaiseEnvido(sheet.chain, el.dataset.kind)) { sheet.chain = [...sheet.chain, el.dataset.kind]; render(); } },
    level(el) { sheet.level = Number(el.dataset.level); render(); },
    clear() { sheet.chain = []; sheet.level = 0; render(); },
    quiero(el) { resolveFromSheet('quiero', Number(el.dataset.team)); },
    no() { if (sheet.starter !== null) resolveFromSheet('no'); },
    flormode(el) { sheet.mode = el.dataset.mode; render(); },
    floteam(el) { sheet.team = Number(el.dataset.team); render(); },
    flocount(el) {
      const n = Number(el.dataset.n);
      if (sheet.mode === 'flor') sheet.count = n; else sheet.rival = n;
      render();
    },
    florapply() {
      if (sheet.team === null) return;
      commit(sheet.mode === 'flor'
        ? S.resolveFlor({ team: sheet.team, count: sheet.count })
        : S.resolveAchico({ team: sheet.team, rivalFlores: sheet.rival }));
    },
    target(el) {
      const target = Number(el.dataset.target);
      if (target === store.game.target) return;
      if (store.game.events.length && !window.confirm(t('changeTargetAsk'))) return;
      store.game = S.newGame({ target, flor: store.game.flor, names: store.game.names });
      save(); render();
    },
    toggleflor() { store.game = Object.assign({}, store.game, { flor: !store.game.flor }); save(); render(); },
    newgame() { newGame(true); },
    restart() { newGame(false); },
  };

  document.addEventListener('click', (e) => {
    if (e.target.id === 'scrim') { closeSheet(); return; }
    const el = e.target.closest('[data-act]');
    if (el && actions[el.dataset.act]) actions[el.dataset.act](el);
  });

  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && sheet) closeSheet(); });

  document.querySelectorAll('.team .name').forEach((input) => {
    const i = Number(input.closest('.team').dataset.team);
    input.addEventListener('input', () => {
      const names = store.game.names.slice();
      names[i] = input.value.trim() ? input.value : null;
      store.game = Object.assign({}, store.game, { names });
      save();
    });
    input.addEventListener('keydown', (e) => { if (e.key === 'Enter') input.blur(); });
  });

  // ---------- Pantalla encendida y registro offline ----------
  async function keepAwake() {
    try {
      if ('wakeLock' in navigator && document.visibilityState === 'visible') await navigator.wakeLock.request('screen');
    } catch (e) { /* no soportado o denegado: no es crítico */ }
  }
  document.addEventListener('visibilitychange', keepAwake);
  keepAwake();

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});

  render();
})();
