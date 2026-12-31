// xem nhanh: node tools/bake/try.mjs "<biểu thức B.xxx()>" ra.png [phóng to]
import { createRequire } from 'node:module'; import fs from 'node:fs'; import { serve } from '../serve.mjs';
const { chromium } = createRequire('/opt/node22/lib/node_modules/')('playwright');
const [, , expr, out, zoom = '2', bg = '#8a7c70'] = process.argv, s = await serve(), b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage(); p.on('console', m => console.log('[page]', m.text())); p.on('pageerror', e => console.log('[err]', e.message));
await p.goto(s.url + '/tools/bake/index.html'); await p.waitForFunction('window.ready', null, { timeout: 60000 });
const t = Date.now();
const r = await p.evaluate(async ([e, z, bg]) => { const r = await (0, eval)('(async()=>(' + e + '))()'); const im = new Image(); im.src = r.png; await im.decode(); const c = document.createElement('canvas'); c.width = im.width * z; c.height = im.height * z; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.fillStyle = bg; g.fillRect(0, 0, c.width, c.height); g.drawImage(im, 0, 0, c.width, c.height); return [c.toDataURL('image/png'), im.width, im.height]; }, [expr, +zoom, bg]);
fs.writeFileSync(out, Buffer.from(r[0].split(',')[1], 'base64')); console.log(r[1], r[2], (Date.now() - t) + 'ms'); await b.close(); s.close();
