// Host-agnostic handler for POST /api/free-read. Uses only Web-standard Request/Response, so the same module runs on
// Cloudflare Pages Functions, Netlify Functions (v2), Vercel (web handler) and the local preview server (scripts/preview.mjs).
// Thin adapters live in functions/api/ and are explained in functions/README.md.
//
// JSON clients (JSON body or Accept: application/json) get JSON. Native form posts (no JS) get a 303 to
// /free-read/thanks/?n=<first name> on success, or a small standalone HTML page listing the problems on failure.
// TODO(INH-1): store/forward the submission (pipeline sheet, notification, confirmation email with the NDA).
// Nothing is stored or sent here, and there are no secrets in this file.
import { clean, emptyValues, fieldNames, validate } from '../../src/lib/free-read.ts';

const MAX_BODY = 20_000; // bytes; the largest legitimate submission is a few KB
const MAX_KEYS = 40;
const HEADERS = { 'cache-control': 'private, no-store' };

export interface HandlerOptions {
  /** Client IP as the host reports it (e.g. CF-Connecting-IP). X-Forwarded-For is never trusted: it is client-controlled. Without this, all requests share one rate-limit bucket. */
  ip?: string;
  /** Extra hosts allowed in the Origin header (e.g. a preview domain). The request's own host is always allowed. */
  allowedHosts?: string[];
}

// Naive in-memory rate limit (per isolate/process). Use the host's edge rate limiter in production.
const MAX_TRACKED = 1000;
const hits = new Map<string, number[]>();
const limited = (ip: string) => {
  const now = Date.now();
  if (hits.size >= MAX_TRACKED) {
    for (const [k, ts] of hits) if (!ts.some((t) => now - t < 60_000)) hits.delete(k);
    // Still over the cap: evict oldest entries (Map keeps insertion order).
    while (hits.size >= MAX_TRACKED) hits.delete(hits.keys().next().value as string);
  }
  const prev = hits.get(ip);
  hits.delete(ip); // re-insert below so the most recently seen key is last
  const recent = (prev ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 6;
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...HEADERS, 'content-type': 'application/json' } });
const see = (location: string) => new Response(null, { status: 303, headers: { ...HEADERS, location } });
const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function page(status: number, heading: string, lines: string[]) {
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(heading)} · Zubair Noor</title>
<style>body{font:18px/1.6 system-ui,sans-serif;max-width:34em;margin:12vh auto;padding:0 24px;color:#111;background:#fff}@media(prefers-color-scheme:dark){body{color:#eee;background:#111}a{color:#9cf}}</style></head>
<body><h1 style="font-size:28px;line-height:1.2">${esc(heading)}</h1>${lines.length ? `<ul>${lines.map((l) => `<li>${esc(l)}</li>`).join('')}</ul>` : ''}<p><a href="/free-read/#form">Back to the form</a></p></body></html>`;
  return new Response(html, { status, headers: { ...HEADERS, 'content-type': 'text/html; charset=utf-8' } });
}

export async function handleFreeRead(request: Request, opts: HandlerOptions = {}): Promise<Response> {
  if (request.method !== 'POST') return new Response('Method not allowed', { status: 405, headers: { ...HEADERS, allow: 'POST' } });
  const type = request.headers.get('content-type') || '';
  const isJsonBody = type.includes('json');
  const wantsJson = isJsonBody || (request.headers.get('accept') || '').includes('application/json');
  const fail = (status: number, errors: Record<string, string>, heading: string) =>
    wantsJson ? json({ ok: false, errors }, status) : page(status, heading, Object.values(errors));

  // Rate limit first, so every request (including honeypot hits) is counted.
  const ip = opts.ip || 'unknown'; // never trust x-forwarded-for: a client can set it to dodge the limit
  if (limited(ip)) return fail(429, { _: 'Too many requests. Try again in a minute.' }, 'Too many requests');

  // Origin check (JSON and native form posts): a browser always sends Origin on cross-site POSTs.
  const origin = request.headers.get('origin');
  if (origin) {
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
    let ok = false;
    try { const h = new URL(origin).host; ok = h === host || h === new URL(request.url).host || (opts.allowedHosts ?? []).includes(h); } catch { /* malformed */ }
    if (!ok) return fail(403, { _: 'Cross-origin request refused.' }, 'Request refused');
  }

  if (Number(request.headers.get('content-length') || 0) > MAX_BODY) return fail(413, { _: 'Request too large.' }, 'Request too large');
  const raw: Record<string, string> = {};
  try {
    // Read the stream with a hard limit, so a missing or false content-length cannot make us buffer a large body.
    let text = '';
    if (request.body) {
      const reader = request.body.getReader();
      const dec = new TextDecoder();
      let size = 0;
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        size += value.byteLength;
        if (size > MAX_BODY) { await reader.cancel().catch(() => {}); return fail(413, { _: 'Request too large.' }, 'Request too large'); }
        text += dec.decode(value, { stream: true });
      }
      text += dec.decode();
    }
    if (isJsonBody) {
      const obj = JSON.parse(text);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj) || Object.keys(obj).length > MAX_KEYS) return fail(400, { _: 'Could not read the request.' }, 'Could not read the request');
      for (const [k, v] of Object.entries(obj)) raw[k] = typeof v === 'string' ? v : '';
    } else {
      let n = 0;
      for (const [k, v] of new URLSearchParams(text)) { if (++n > MAX_KEYS) return fail(400, { _: 'Could not read the request.' }, 'Could not read the request'); raw[k] = v; }
    }
  } catch {
    return fail(400, { _: 'Could not read the request.' }, 'Could not read the request');
  }

  if (raw.hp_url) return wantsJson ? json({ ok: true }) : see('/free-read/thanks/'); // honeypot: pretend success

  const values = emptyValues();
  for (const k of fieldNames) values[k] = clean(k, (raw[k] ?? '').slice(0, 700));
  const errors = validate(values);
  if (Object.keys(errors).length) return fail(422, errors as Record<string, string>, 'Please check the form');

  // Strip lone surrogates (a slice can split a pair) so encodeURIComponent cannot throw.
  const first = values.name.split(/\s+/)[0].slice(0, 60).replace(/[\uD800-\uDBFF](?![\uDC00-\uDFFF])|(?<![\uD800-\uDBFF])[\uDC00-\uDFFF]/g, '');
  let enc = '';
  try { enc = encodeURIComponent(first); } catch { enc = ''; }
  return wantsJson ? json({ ok: true, firstName: first }) : see(enc ? `/free-read/thanks/?n=${enc}` : '/free-read/thanks/');
}
