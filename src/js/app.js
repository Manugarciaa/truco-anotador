(function () {
  'use strict';

  const S = window.Scoring;
  const { ui, calls, guideOrder, callNames } = window.I18N;
  const KEY = 'truco-anotador:v1';
  const $ = (sel, root = document) => root.querySelector(sel);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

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
  let sheet = null; // estado de la hoja abierta

  const t = (key, ...args) => {
    const v = ui[store.lang][key];
    return typeof v === 'function' ? v(...args) : v;
  };
  const teamName = (i) => store.game.names[i] || t(i === 0 ? 'us' : 'them');
  const callName = (key) => callNames[key];

  // ---------- Tantos con palitos ----------
  // Cada cuadrado son 5 puntos: arriba, derecha, abajo, izquierda y la diagonal.
  function tallySVG(score, target) {
    const sq = 40, gap = 16, pad = 6;
    const rows = target === 30 ? 2 : 1;
    const labelH = target === 30 ? 20 : 0;
    const step = sq + labelH + pad * 2;
    const W = 3 * sq + 2 * gap + pad * 2;
    const H = rows * step;
    let out = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="${score}/${target}" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">`;
    for (let r = 0; r < rows; r++) {
      const top = r * step;
      if (target === 30) {
        out += `<text x="${W / 2}" y="${top + 14}" text-anchor="middle" fill="currentColor" stroke="none" font-size="12" font-weight="700" opacity=".7">${(r === 0 ? 'MALAS' : 'BUENAS')}</text>`;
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
          out += `<line x1="${s[0]}" y1="${s[1]}" x2="${s[2]}" y2="${s[3]}" opacity="${i < lit ? 1 : 0.13}"/>`;
        });
      }
    }
    return out + '</svg>';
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
      $('.num', sec).textContent = d.scores[i];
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

  function renderWinner(d) {
    const el = $('#winner');
    if (d.winner === null) { el.hidden = true; el.innerHTML = ''; return; }
    const w = d.winner;
    const wasHidden = el.hidden;
    el.hidden = false;
    el.innerHTML = `<div class="win-card">
      <div class="trophy" aria-hidden="true">🏆</div>
      <h1>${esc(t('winner'))} <span style="color:var(--t${w})">${esc(teamName(w))}</span></h1>
      <div class="final">${d.scores[0]} – ${d.scores[1]} · ${esc(t('winnerSub'))}</div>
      <div class="stack">
        <button type="button" class="choice" data-act="undo">${esc(t('undoLast'))}</button>
        <button type="button" class="choice primary" data-act="restart">${esc(t('again'))}</button>
      </div></div>`;
    if (wasHidden && navigator.vibrate) navigator.vibrate([60, 40, 120]);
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
    return `<div class="sheet-h"><h2>${esc(title)}</h2><div class="row" style="flex:none">
      ${withHelp ? `<button type="button" class="icon" data-act="help" aria-pressed="${store.help}" aria-label="${esc(t('help'))}">ⓘ</button>` : ''}
      <button type="button" class="icon" data-act="close" aria-label="${esc(t('close'))}">✕</button></div></div>`;
  }

  function infoBlock(key) {
    const c = calls[store.lang][key];
    return `<div class="info"><h3>${esc(callName(key))}</h3><dl>
      <dt>${esc(t('what'))}</dt><dd>${esc(c.what)}</dd>
      <dt>${esc(t('answer'))}</dt><dd>${esc(c.answer)}</dd>
      <dt>${esc(t('worth'))}</dt><dd>${esc(c.worth)}</dd></dl></div>`;
  }

  const teamButtons = (selected, action, extra = '') =>
    `<div class="row">${[0, 1].map((i) =>
      `<button type="button" class="choice t${i}${selected === i ? ' on' : ''}" data-act="${action}" data-team="${i}" ${extra}>${esc(teamName(i))}</button>`).join('')}</div>`;

  function resolutionHTML(accepted, refused, refusedTeam, canRefuse) {
    return `<div class="stake">
        <div>${esc(t('ifQuiero'))}<b>${accepted} ${esc(accepted === 1 ? t('pt') : t('pts'))}</b></div>
        <div>${esc(t('ifNo'))}<b>${refused} ${esc(refused === 1 ? t('pt') : t('pts'))}${refusedTeam === null ? '' : ` · ${esc(teamName(refusedTeam))}`}</b></div>
      </div>
      <div class="row">${[0, 1].map((i) =>
        `<button type="button" class="choice primary" data-act="quiero" data-team="${i}">${esc(t('quieroWins'))}<br>${esc(teamName(i))}</button>`).join('')}</div>
      <div class="stack" style="margin-top:8px">
        <button type="button" class="choice danger" data-act="no" ${canRefuse ? '' : 'disabled'}>${esc(t('noQuiero'))}${refusedTeam === null ? '' : ` · +${refused} ${esc(teamName(refusedTeam))}`}</button>
        ${canRefuse ? '' : `<p class="note" style="margin:0">${esc(t('pickCaller'))}</p>`}
      </div>`;
  }

  function renderSheet(d) {
    const body = $('#sheet-body');
    const g = store.game;
    let html = '';

    if (sheet.kind === 'envido') {
      const c = sheet.chain;
      const has = c.length > 0;
      html += header(callName('envido'), true);
      html += `<div class="sub">${esc(t('whoSang'))}</div>` + teamButtons(sheet.starter, 'starter');
      html += `<div class="sub">${esc(t('chain'))}</div><div class="chain">${c.map((k, i) => {
        const who = sheet.starter === null ? '' : `<span> · ${esc(teamName(S.lastCaller(sheet.starter, i + 1)))}</span>`;
        const cls = sheet.starter === null ? '' : ` t${S.lastCaller(sheet.starter, i + 1)}`;
        return `<span class="chip${cls}">${esc(callName(k))}${who}</span>`;
      }).join('') || `<span class="note">—</span>`}</div>`;
      const falta = S.faltaEnvidoPoints(d.scores, g.target);
      html += `<div class="row">${['envido', 'real', 'falta'].map((k) =>
        `<button type="button" class="choice" data-act="chain" data-kind="${k}" ${S.canRaiseEnvido(c, k) ? '' : 'disabled'}>${esc(callName(k))}<small>${k === 'falta' ? '= ' + falta : '+' + S.ENVIDO_VALUES[k]}</small></button>`).join('')}</div>`;
      if (has) {
        html += `<div style="height:10px"></div>` + resolutionHTML(
          S.envidoAccepted(c, d.scores, g.target), S.envidoRefused(c),
          sheet.starter === null ? null : S.lastCaller(sheet.starter, c.length), sheet.starter !== null);
        html += `<div class="row" style="margin-top:8px"><button type="button" class="choice small" data-act="clear">${esc(t('clear'))}</button></div>`;
      }
      if (store.help) html += infoBlock(has ? (c[c.length - 1]) : 'envido');
    }

    if (sheet.kind === 'truco') {
      const lv = sheet.level;
      const keys = ['truco', 'retruco', 'vale4'];
      html += header(callName('truco'), true);
      html += `<div class="sub">${esc(t('whoSangTruco'))}</div>` + teamButtons(sheet.starter, 'starter');
      html += `<div class="sub">${esc(t('chain'))}</div><div class="chain">${keys.slice(0, lv).map((k, i) => {
        const cls = sheet.starter === null ? '' : ` t${S.lastCaller(sheet.starter, i + 1)}`;
        const who = sheet.starter === null ? '' : `<span> · ${esc(teamName(S.lastCaller(sheet.starter, i + 1)))}</span>`;
        return `<span class="chip${cls}">${esc(callName(k))}${who}</span>`;
      }).join('') || `<span class="note">—</span>`}</div>`;
      html += `<div class="row">${keys.map((k, i) =>
        `<button type="button" class="choice" data-act="level" data-level="${i + 1}" ${i === lv ? '' : 'disabled'}>${esc(callName(k))}<small>${S.TRUCO_VALUES[i]}</small></button>`).join('')}</div>`;
      if (lv > 0) {
        html += `<div style="height:10px"></div>` + resolutionHTML(
          S.trucoAccepted(lv), S.trucoRefused(lv),
          sheet.starter === null ? null : S.lastCaller(sheet.starter, lv), sheet.starter !== null);
        html += `<div class="row" style="margin-top:8px"><button type="button" class="choice small" data-act="clear">${esc(t('clear'))}</button></div>`;
      }
      html += `<p class="note">${esc(t('handNote'))}</p>`;
      if (store.help) html += infoBlock(lv > 0 ? keys[lv - 1] : 'truco');
    }

    if (sheet.kind === 'flor') {
      html += header(callName('flor'), true);
      html += `<div class="row" style="margin-bottom:10px">
        <button type="button" class="choice${sheet.mode === 'flor' ? ' on' : ''}" data-act="flormode" data-mode="flor">${esc(t('florTitle'))}</button>
        <button type="button" class="choice${sheet.mode === 'achico' ? ' on' : ''}" data-act="flormode" data-mode="achico">${esc(t('achicoTitle'))}</button></div>`;
      const n = sheet.mode === 'flor' ? sheet.count : sheet.rival;
      const pts = sheet.mode === 'flor' ? S.FLOR_POINTS * n : S.FLOR_POINTS * n + 1;
      html += `<div class="sub">${esc(sheet.mode === 'flor' ? t('florWins') : t('achicoWho'))}</div>` + teamButtons(sheet.team, 'floteam');
      html += `<div class="sub">${esc(sheet.mode === 'flor' ? t('florCount') : t('rivalFlores'))}</div>
        <div class="counter">${[1, 2, 3].map((k) =>
          `<button type="button" class="choice${n === k ? ' on' : ''}" data-act="flocount" data-n="${k}">${k}</button>`).join('')}</div>`;
      const who = sheet.team === null ? null : (sheet.mode === 'flor' ? sheet.team : 1 - sheet.team);
      html += `<div class="stack" style="margin-top:12px"><button type="button" class="choice primary" data-act="florapply" ${who === null ? 'disabled' : ''}>${esc(t('apply'))}: +${pts}${who === null ? '' : ' · ' + esc(teamName(who))}</button></div>`;
      if (store.help) html += infoBlock('flor');
    }

    if (sheet.kind === 'menu') {
      html += header(t('menuTitle'), false);
      html += `<div class="sub">${esc(t('target'))}</div><div class="row">
        <button type="button" class="choice${g.target === 30 ? ' on' : ''}" data-act="target" data-target="30">${esc(t('t30'))}</button>
        <button type="button" class="choice${g.target === 15 ? ' on' : ''}" data-act="target" data-target="15">${esc(t('t15'))}</button></div>`;
      html += `<div class="stack" style="margin-top:10px">
        <button type="button" class="toggle" data-act="toggleflor" aria-pressed="${g.flor}"><span>${esc(t('florOpt'))}<br><small class="note">${esc(t('florOptHint'))}</small></span><span class="sw"></span></button>
        <button type="button" class="toggle" data-act="help" aria-pressed="${store.help}"><span>${esc(t('help'))}<br><small class="note">${esc(t('helpHint'))}</small></span><span class="sw"></span></button>
        <button type="button" class="choice danger" data-act="newgame">${esc(t('newGame'))}</button></div>`;
      html += `<div class="sub">${esc(t('history'))}</div>`;
      html += g.events.length
        ? `<ul class="hist">${g.events.slice().reverse().map((e) =>
          `<li class="t${e.team}"><span>${esc(teamName(e.team))} · ${esc(e.label)}</span><b>+${e.points}</b></li>`).join('')}</ul>`
        : `<p class="note">${esc(t('historyEmpty'))}</p>`;
      html += `<p class="note">${esc(t('saved'))} ${esc(t('offline'))}<br>${esc(t('installIos'))}<br>${esc(t('installAndroid'))}</p>`;
    }

    if (sheet.kind === 'guide') {
      html += header(t('guideTitle'), false);
      html += guideOrder.map(infoBlock).join('');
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
      const team = Number(el.dataset.team);
      const ev = S.resolveHand({ team });
      store.game = S.addEvent(store.game, ev); save(); render();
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
  let lock = null;
  async function keepAwake() {
    try {
      if ('wakeLock' in navigator && document.visibilityState === 'visible') lock = await navigator.wakeLock.request('screen');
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
