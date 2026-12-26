// Prueba de extremo a extremo: Chromium (perfil Android) y WebKit (perfil iPhone).
import { chromium, webkit, devices } from 'playwright';
import { startServer } from '../../scripts/serve.mjs';

const { server, port } = await startServer(0);
const URL = `http://localhost:${port}/index.html`;
let fails = 0;
const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails++; };

async function run(name, type, device) {
  console.log('=== ' + name);
  const browser = await type.launch();
  const ctx = await browser.newContext({ ...devices[device], serviceWorkers: 'allow' });
  const page = await ctx.newPage();
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const num = (i) => page.locator(`.team.t${i} .num`).innerText();

  // Envido + real envido, quiero, gana el equipo 1 => 5
  await page.click('[data-sheet="envido"]');
  await page.click('[data-act="starter"][data-team="0"]');
  await page.click('[data-act="chain"][data-kind="envido"]');
  await page.click('[data-act="chain"][data-kind="real"]');
  ok(await page.locator('[data-act="chain"][data-kind="envido"]').isDisabled(), 'envido deshabilitado después de real');
  await page.click('[data-act="quiero"][data-team="1"]');
  ok((await num(1)) === '5' && (await num(0)) === '0', 'envido + real, quiero => 5 al equipo 1');

  // Retruco con "no quiero": empieza 0, sube 1, 0 dice no quiero => suma 1 con 2
  await page.click('[data-sheet="truco"]');
  await page.click('[data-act="starter"][data-team="0"]');
  await page.click('[data-act="level"][data-level="1"]');
  await page.click('[data-act="level"][data-level="2"]');
  await page.click('[data-act="no"]');
  ok((await num(1)) === '7', 'retruco no quiero => +2 al equipo que subió');

  await page.reload();
  ok((await num(1)) === '7', 'el puntaje sobrevive a recargar');
  await page.click('#btn-undo');
  ok((await num(1)) === '5', 'deshacer quita el último evento');

  await page.fill('.team.t0 .name', 'Mochi');
  await page.reload();
  ok((await page.inputValue('.team.t0 .name')) === 'Mochi', 'el nombre persiste');

  // Falta envido con el líder en 5 => 25
  await page.click('[data-sheet="envido"]');
  await page.click('[data-act="chain"][data-kind="falta"]');
  ok((await page.locator('[data-act="chain"][data-kind="falta"]').innerText()).includes('25'), 'falta envido ofrece 25 con líder en 5');
  await page.click('[data-act="quiero"][data-team="0"]');
  ok((await num(0)) === '25', 'falta envido aceptado => 25');

  // Inglés: la guía explica y conserva los nombres en español
  await page.click('[data-act="lang"][data-lang="en"]');
  // La guía está en la barra superior o dentro del menú según la versión de la interfaz.
  if (!(await page.locator('[data-act="guide"]').first().isVisible())) await page.click('[data-act="menu"]');
  await page.click('[data-act="guide"]');
  const guide = await page.locator('#hoja-cuerpo').innerText();
  ok(/Falta envido/.test(guide) && /leader/i.test(guide), 'guía en inglés con nombres de cantos en español');
  await page.click('[data-act="close"]');

  // Ganar: con 25 la falta vale 5
  await page.click('[data-sheet="envido"]');
  await page.click('[data-act="chain"][data-kind="falta"]');
  await page.click('[data-act="quiero"][data-team="0"]');
  ok(await page.locator('#winner').isVisible(), 'aparece el aviso de ganador');
  ok((await page.locator('#winner h1').innerText()).includes('Mochi'), 'el aviso nombra al ganador');
  await page.click('#winner [data-act="undo"]');
  ok(!(await page.locator('#winner').isVisible()), 'deshacer quita el aviso');

  // Sin red
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(500);
  await ctx.setOffline(true);
  await page.reload();
  ok((await num(0)) === '25', 'funciona sin red tras recargar');
  ok(errors.length === 0, 'sin errores de consola' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close();
}

try {
  await run('android', chromium, 'Pixel 7');
  await run('iphone', webkit, 'iPhone 14');
} finally {
  server.close();
}
process.exit(fails ? 1 : 0);
