// Local preview of the static build: serves dist/ like a static host (directory index, trailing-slash redirect,
// dist/_redirects) and routes POST /api/free-read through the same handler the serverless function uses.
// Usage: npm run build && npm run preview   (PORT=4321 HOST=127.0.0.1 by default). No dependencies.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';

const ROOT = resolve('dist');
const PORT = Number(process.env.PORT || 4321);
const HOST = process.env.HOST || '127.0.0.1';
if (!existsSync(ROOT)) { console.error('dist/ not found. Run `npm run build` first.'); process.exit(1); }
const { handleFreeRead } = await import(pathToFileURL(resolve('functions/_lib/free-read-handler.ts')).href);

const types = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.avif': 'image/avif', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.ico': 'image/x-icon' };
const rules = (existsSync(join(ROOT, '_redirects')) ? readFileSync(join(ROOT, '_redirects'), 'utf8') : '')
  .split('\n').map((l) => l.trim().split(/\s+/)).filter((p) => p.length >= 2 && !p[0].startsWith('#'));
const isFile = async (p) => { try { return (await stat(p)).isFile(); } catch { return false; } };
const isDir = async (p) => { try { return (await stat(p)).isDirectory(); } catch { return false; } };

createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    if (url.pathname === '/api/free-read') {
      const chunks = []; let size = 0;
      for await (const c of req) {
        size += c.length;
        if (size > 1_000_000) { res.writeHead(413, { 'content-type': 'text/plain' }); res.end('Request too large'); req.destroy(); return; }
        chunks.push(c);
      }
      const request = new Request(url, { method: req.method, headers: req.headers, body: ['GET', 'HEAD'].includes(req.method) ? undefined : Buffer.concat(chunks) });
      const out = await handleFreeRead(request, { ip: req.socket.remoteAddress });
      res.writeHead(out.status, Object.fromEntries(out.headers));
      return res.end(Buffer.from(await out.arrayBuffer()));
    }
    const hit = rules.find(([from]) => from === url.pathname);
    if (hit) { res.writeHead(Number(hit[2]) || 301, { location: hit[1] }); return res.end(); }

    let decoded;
    try { decoded = decodeURIComponent(url.pathname); } catch { res.writeHead(400, { 'content-type': 'text/plain' }); return res.end('Bad request'); }
    const rel = normalize(decoded).replace(/^([/\\]|\.\.[/\\])+/, '');
    let file = join(ROOT, rel);
    if (file !== ROOT && !file.startsWith(ROOT + sep)) { res.writeHead(403); return res.end(); }
    if (await isDir(file)) {
      if (!url.pathname.endsWith('/')) { res.writeHead(301, { location: url.pathname + '/' + url.search }); return res.end(); }
      file = join(file, 'index.html');
    }
    if (!(await isFile(file))) {
      const nf = join(ROOT, '404.html');
      res.writeHead(404, { 'content-type': types['.html'] });
      return res.end((await isFile(nf)) ? await readFile(nf) : 'Not found');
    }
    const headers = { 'content-type': types[extname(file)] || 'application/octet-stream' };
    if (url.pathname.startsWith('/_astro/')) headers['cache-control'] = 'public, max-age=31536000, immutable';
    res.writeHead(200, headers);
    res.end(await readFile(file));
  } catch (e) {
    console.error(e);
    res.writeHead(500); res.end('Server error');
  }
}).listen(PORT, HOST, () => console.log(`Preview of dist/ at http://${HOST}:${PORT}/`));
