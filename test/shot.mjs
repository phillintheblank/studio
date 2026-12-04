// Serve docs/ on localhost (or another folder, with ROOT=), load the studio's page in headless Chrome, run an optional
// script against it, and save a picture.
//   node test/shot.mjs <out.png> [script.mjs]
//   QUERY (for example r=community/ureter-at-hysterectomy or case=ect), HASH (what follows the #), W, H, LIVE=1
//   PLAYWRIGHT: where the playwright package is, if it is not installed beside this repository; CHROME: the browser
// The picture is drawn in software, so that a result does not depend on the graphics card: a frame costs a second or
// more. The page's own frame loop therefore stays paused unless LIVE=1, and a script drives tick() and render().
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url));
const { chromium } = await import(process.env.PLAYWRIGHT || (fs.existsSync('/opt/npm-tools/node_modules/playwright/index.mjs') ? '/opt/npm-tools/node_modules/playwright/index.mjs' : 'playwright'));
const root = process.env.ROOT ? path.resolve(process.env.ROOT) : path.join(here, '..', 'docs');
const types = { '.html': 'text/html', '.js': 'text/javascript', '.json': 'application/json' };
const server = http.createServer((req, res) => {
  const f = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); res.end('not found'); return; }
  res.writeHead(200, { 'content-type': types[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(res);
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const url = 'http://127.0.0.1:' + server.address().port + '/';
const out = process.argv[2] || path.join(here, 'out/shot.png'), script = process.argv[3] || '';
const chrome = process.env.CHROME || (fs.existsSync('/usr/bin/google-chrome') ? '/usr/bin/google-chrome' : undefined);
const browser = await chromium.launch({ executablePath: chrome, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: +(process.env.W || 1440), height: +(process.env.H || 900) }, acceptDownloads: true, permissions: ['clipboard-read', 'clipboard-write'] });
const page = await ctx.newPage();
const errs = [];
page.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/GPU stall|WebGL-|GroupMarkerNotSet/.test(m.text())) errs.push(m.type() + ': ' + m.text()); });
page.on('pageerror', e => errs.push('pageerror: ' + e.message + '\n' + (e.stack || '').split('\n').slice(0, 4).join('\n')));
await ctx.route('**/fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }));
if (!process.env.LIVE) await ctx.addInitScript(() => { window.__simPause = true; });
page.studioUrl = url; page.studioErrors = errs;
// Load the page at an address and wait until the simulator has started.
page.open = async rest => { await page.goto('about:blank'); await page.goto(url + (rest || '')); // by way of an empty page, so that an address that differs only after its # is loaded afresh here too
  await page.waitForFunction(() => window.__simBooted && window.__studio, null, { timeout: 120000 }); await page.waitForTimeout(300); };
let code = 0;
try {
  await page.open((process.env.QUERY ? '?' + process.env.QUERY : '') + (process.env.HASH ? '#' + process.env.HASH : ''));
  if (script) { const fn = (await import(path.resolve(script))).default; await fn(page, ctx); }
} catch (e) { console.log('SCRIPT ERROR: ' + (e.stack || e.message)); code = 1; }
fs.mkdirSync(path.dirname(out), { recursive: true });
try { await page.screenshot({ path: out }); } catch (e) { console.log('no picture: ' + e.message); }
console.log(errs.length ? 'CONSOLE:\n' + errs.slice(0, 12).join('\n') : 'no console errors');
await browser.close(); server.close(); process.exit(code);
