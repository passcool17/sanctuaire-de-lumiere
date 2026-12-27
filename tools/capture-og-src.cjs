#!/usr/bin/env node
const http = require('http'), fs = require('fs'), path = require('path');
const { chromium } = require('/usr/local/lib/pnpm/5/node_modules/playwright-core');
const ROOT = '/workspace/jeu-zelda-chretien';
const MIME = { '.html':'text/html', '.js':'application/javascript', '.css':'text/css', '.json':'application/json', '.png':'image/png', '.ttf':'font/ttf' };
const srv = http.createServer((req, res) => {
  const u = decodeURIComponent(req.url.split('?')[0]);
  const f = path.join(ROOT, u === '/' ? 'index.html' : u);
  if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' });
  fs.createReadStream(f).pipe(res);
});
const sleep = (ms) => new Promise(r => setTimeout(r, ms));
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r));
  const port = srv.address().port;
  const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--use-gl=angle','--use-angle=swiftshader','--no-sandbox'] });
  const ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, deviceScaleFactor: 4 });
  const p = await ctx.newPage();
  await p.goto('http://127.0.0.1:' + port + '/', { waitUntil: 'networkidle' });
  await p.waitForFunction(() => window.__zelda);
  await p.click('#btn-play');
  await sleep(600);
  fs.mkdirSync(ROOT + '/previews/og-src', { recursive: true });
  await p.locator('#game-stage canvas').screenshot({ path: ROOT + '/previews/og-src/courtyard-canvas.png' });
  // walk north into hall
  for (let i = 0; i < 8; i++) {
    const s = await p.evaluate(() => window.__zelda.getSnapshot());
    if (s.roomKey === '0,0') break;
    await p.keyboard.down('ArrowUp'); await sleep(450); await p.keyboard.up('ArrowUp'); await sleep(250);
  }
  await sleep(500);
  console.log('room', (await p.evaluate(() => window.__zelda.getSnapshot())).roomKey);
  await p.locator('#game-stage canvas').screenshot({ path: ROOT + '/previews/og-src/temple-canvas.png' });
  await b.close(); srv.close();
})().catch(e => { console.error(e); process.exit(1); });
