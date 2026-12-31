// Máy chủ tĩnh tối giản cho lúc phát triển: node tools/serve.mjs [cổng]
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const T = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.mjs': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.svg': 'image/svg+xml' };
export function serve(port = 0) {
  const s = http.createServer((q, r) => {
    let p = path.normalize(path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname))); if (!p.startsWith(root)) { r.writeHead(403).end(); return; }
    if (p.endsWith(path.sep) || (fs.existsSync(p) && fs.statSync(p).isDirectory())) p = path.join(p, 'index.html');
    fs.readFile(p, (e, d) => { if (e) { r.writeHead(404).end('404'); return; } r.writeHead(200, { 'content-type': T[path.extname(p)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(d); });
  });
  return new Promise(k => s.listen(port, '127.0.0.1', () => k({ url: `http://127.0.0.1:${s.address().port}`, close: () => s.close() })));
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const s = await serve(+process.argv[2] || 5173); console.log('Mở', s.url); }
