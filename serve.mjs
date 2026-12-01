import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const port = Number(process.env.PORT) || 3000;
const types = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.png': 'image/png', '.svg': 'image/svg+xml', '.json': 'application/json' };

/* /api/* yerelde de çalışsın (veri bellekte tutulur, ADMIN_PASSWORD yoksa yerelde "deneme" kullanılır) */
process.env.ADMIN_PASSWORD ||= 'deneme';
async function runApi(name, req, res, url) {
  const chunks = []; for await (const c of req) chunks.push(c);
  const raw = Buffer.concat(chunks).toString('utf8'); try { req.body = raw ? JSON.parse(raw) : {}; } catch { req.body = {}; }
  req.query = Object.fromEntries(url.searchParams);
  try { const mod = await import(pathToFileURL(join(root, 'api', name + '.js')).href); await (mod.default || mod)(req, res); }
  catch (e) { res.statusCode = 500; res.end(JSON.stringify({ ok: false, error: 'server', detail: String(e.message) })); }
}

createServer(async (req, res) => {
  const url = new URL(req.url ?? '/', 'http://localhost');
  const m = /^\/api\/([a-z]+)$/.exec(url.pathname);
  if (m) { await runApi(m[1], req, res, url); return; }
  let rel = normalize(decodeURIComponent(url.pathname)).replace(/^([/\\])+/, '') || 'index.html';
  if (rel.includes('..')) { res.writeHead(403).end('Yasak'); return; }
  if (!extname(rel)) rel += '.html';
  try {
    const data = await readFile(join(root, rel));
    res.writeHead(200, { 'Content-Type': types[extname(rel)] ?? 'application/octet-stream', 'Cache-Control': 'no-store' }).end(data);
  } catch {
    res.writeHead(404).end('Bulunamadı');
  }
}).listen(port, () => process.stdout.write(`Oyun: http://localhost:${port}\n`));
