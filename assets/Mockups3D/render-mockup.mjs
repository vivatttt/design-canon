#!/usr/bin/env node
/**
 * Рендер 3D-мокапа в PNG без браузера под рукой: подставляет скриншот, цвета и фон,
 * снимает кадр точного размера через API движка.
 *
 *   node render-mockup.mjs phone.html --screen shot.png --out phone.png --size 1600x2000
 *   node render-mockup.mjs laptop.html --screen app.png --bg "linear-gradient(180deg,#0e1016,#2a2f3a)" \
 *        --set frameColor=#d9d9dc --set backColor=#e6e6e9 --set open=0.8 --out laptop.png --size 2400x1500
 *   node render-mockup.mjs hand.html --screen shot.png --transparent --out hand.png --size 1800x2400
 *
 * Ключи:
 *   --screen <файл|url>      изображение экрана (png/jpg/webp; mp4/webm — видео, кадр по --time)
 *   --out <файл.png>         куда сохранить (по умолчанию mockup.png)
 *   --size <WxH>             размер PNG в пикселях (по умолчанию размер окна шаблона)
 *   --bg <css>               фон: цвет или градиент; `transparent` — без фона
 *   --transparent            то же, что --bg transparent: устройство с тенями на прозрачном
 *   --set key=value          любой ключ конфига движка (frameColor, backColor, pose, rotateY, open, handPose, environment …)
 *   --time <сек>             момент видео/анимации для кадра (по умолчанию 0)
 *   --three <папка>          локальная сборка three.js r180 (папка с build/ и examples/jsm), если нет доступа к jsDelivr
 *   --keep-open              не закрывать браузер (для отладки с --headed)
 *   --headed                 показать окно браузера
 *
 * Требования: Node 18+, пакет playwright с Chromium (`npm i playwright && npx playwright install chromium`).
 * Шаблоны тянут three.js с cdn.jsdelivr.net; офлайн — укажите --three.
 */
import { createServer } from 'node:http';
import { readFile, writeFile, stat } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const args = process.argv.slice(2);
const template = args.find((a) => !a.startsWith('--'));
if (!template) { console.error('Укажите шаблон: phone.html | laptop.html | tablet.html | hand.html'); process.exit(1); }
const opt = { set: [] };
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (!a.startsWith('--')) continue;
  const key = a.slice(2);
  if (key === 'transparent' || key === 'keep-open' || key === 'headed') { opt[key] = true; continue; }
  const v = args[++i];
  if (key === 'set') opt.set.push(v); else opt[key] = v;
}
const templatePath = path.resolve(template);
const root = path.dirname(templatePath);
const threeDir = opt.three ? path.resolve(opt.three) : null;

const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.webm': 'video/webm', '.glb': 'model/gltf-binary' };

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://x');
    let file;
    if (threeDir && url.pathname.startsWith('/three/')) file = path.join(threeDir, url.pathname.slice(7));
    else file = path.join(root, decodeURIComponent(url.pathname));
    if (!existsSync(file) || !(await stat(file)).isFile()) { res.writeHead(404); res.end(); return; }
    let body = await readFile(file);
    const ext = path.extname(file).toLowerCase();
    if (ext === '.html' && threeDir) {
      body = Buffer.from(body.toString('utf8')
        .replace('"three":"https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js"', '"three":"/three/build/three.module.js"')
        .replace('"three/":"https://cdn.jsdelivr.net/npm/three@0.180.0/"', '"three/":"/three/"'));
    }
    res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream', 'access-control-allow-origin': '*' });
    res.end(body);
  } catch (e) { res.writeHead(500); res.end(String(e)); }
});
await new Promise((r) => server.listen(0, '127.0.0.1', r));
const port = server.address().port;

const require = createRequire(import.meta.url);
let chromium;
try { ({ chromium } = require('playwright')); } catch (e) { ({ chromium } = await import('playwright')); }
const browser = await chromium.launch({ headless: !opt.headed, args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
page.on('pageerror', (e) => console.error('[page]', e.message));

const query = new URLSearchParams();
if (opt.transparent) opt.bg = 'transparent';
if (opt.bg) query.set('bg', opt.bg);
let [w, h] = (opt.size || '').split('x').map(Number);
if (w && h) { query.set('w', String(w)); query.set('h', String(h)); }
for (const kv of opt.set) { const i = kv.indexOf('='); query.set(kv.slice(0, i), kv.slice(i + 1)); }

await page.goto(`http://127.0.0.1:${port}/${path.basename(templatePath)}?${query}`, { waitUntil: 'load' });
await page.waitForFunction(() => window.DeckMockup, null, { timeout: 60000 });

if (opt.screen) {
  let src = opt.screen;
  if (!/^(https?:|data:)/.test(src)) {
    const file = path.resolve(src);
    const ext = path.extname(file).toLowerCase();
    if (/\.(mp4|webm|mov|m4v)$/.test(ext)) src = `http://127.0.0.1:${port}/${path.relative(root, file).split(path.sep).join('/')}`;
    else src = `data:${MIME[ext] || 'image/png'};base64,${(await readFile(file)).toString('base64')}`;
  }
  await page.evaluate((s) => window.DeckMockup.setScreen(s), src);
}
const settled = await page.evaluate(() => window.DeckMockup.ready(60000));
if (!settled) console.warn('Модель или экран не загрузились за 60 с — кадр может быть неполным. Проверьте доступ к jsDelivr или передайте --three.');
const failure = await page.evaluate(() => window.DeckMockup.mockup.failure());
if (failure) console.warn('Движок сообщает:', failure);

if (!w || !h) [w, h] = await page.evaluate(() => { const r = document.querySelector('.dmk-viewport').getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; });
const time = Number(opt.time || 0);
const dataUrl = await page.evaluate(async ({ w, h, backdrop, time }) => {
  const api = window.DeckMockup;
  await api.ready();
  api.mockup.beginCapture(w, h);
  const frame = await api.mockup.captureFrame(time);
  const out = document.createElement('canvas'); out.width = w; out.height = h;
  const ctx = out.getContext('2d');
  if (backdrop) {
    const css = getComputedStyle(document.querySelector('.dmk-viewport')).getPropertyValue('--dmk-background').trim();
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;background:${css.replace(/"/g, "'")}"></div></foreignObject></svg>`;
    await new Promise((resolve) => { const img = new Image(); img.onload = () => { ctx.drawImage(img, 0, 0, w, h); resolve(); }; img.onerror = resolve; img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); });
  }
  ctx.drawImage(frame, 0, 0, w, h);
  api.mockup.endCapture();
  return out.toDataURL('image/png');
}, { w, h, backdrop: !opt.transparent, time });

const out = path.resolve(opt.out || 'mockup.png');
await writeFile(out, Buffer.from(dataUrl.split(',')[1], 'base64'));
console.log(`PNG ${w}×${h} → ${out}`);
if (!opt['keep-open']) { await browser.close(); server.close(); }
