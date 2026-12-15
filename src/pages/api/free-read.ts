import type { APIRoute } from 'astro';
import { clean, emptyValues, fieldNames, validate, type Values } from '../../lib/free-read';
export const prerender = false;

// JSON clients (JSON body or Accept: application/json) get JSON. Native form posts get a 303:
// success -> /free-read/thanks/, errors -> /free-read/#form with the values and messages in a short-lived cookie.
// TODO(INH-1): store/forward the submission (pipeline sheet, notification, confirmation email with the NDA).
// Nothing is stored or sent here, and there are no secrets in this file.

const MAX_BODY = 20_000; // bytes; the largest legitimate submission is a few KB
const MAX_KEYS = 40;
const HEADERS = { 'cache-control': 'private, no-store' };

// Naive in-memory rate limit (per server process). Use the host's edge limiter in production.
const hits = new Map<string, number[]>();
const limited = (ip: string) => {
  const now = Date.now();
  if (hits.size > 1000) for (const [k, ts] of hits) if (!ts.some((t) => now - t < 60_000)) hits.delete(k);
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 6;
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...HEADERS, 'content-type': 'application/json' } });
const see = (location: string) => new Response(null, { status: 303, headers: { ...HEADERS, location } });

export const POST: APIRoute = async ({ request, cookies, clientAddress }) => {
  const type = request.headers.get('content-type') || '';
  const isJsonBody = type.includes('json');
  const wantsJson = isJsonBody || (request.headers.get('accept') || '').includes('application/json');

  // Rate limit first, so every request (including honeypot hits) is counted. Key: first X-Forwarded-For hop if present.
  let ip = (request.headers.get('x-forwarded-for') || '').split(',')[0].trim();
  if (!ip) { try { ip = clientAddress; } catch { ip = 'unknown'; } }
  if (limited(ip || 'unknown')) return wantsJson ? json({ ok: false, errors: { _: 'Too many requests. Try again in a minute.' } }, 429) : see('/free-read/?busy=1');

  // JSON posts are not covered by Astro's form checkOrigin, so compare Origin here.
  const origin = request.headers.get('origin');
  if (isJsonBody && origin) {
    const host = request.headers.get('x-forwarded-host') || request.headers.get('host') || new URL(request.url).host;
    let ok = false; try { ok = new URL(origin).host === host; } catch { /* malformed */ }
    if (!ok) return json({ ok: false, errors: { _: 'Cross-origin request refused.' } }, 403);
  }

  if (Number(request.headers.get('content-length') || 0) > MAX_BODY) return json({ ok: false, errors: { _: 'Request too large.' } }, 413);
  const raw: Record<string, string> = {};
  try {
    const text = await request.text();
    if (text.length > MAX_BODY) return json({ ok: false, errors: { _: 'Request too large.' } }, 413);
    if (isJsonBody) {
      const obj = JSON.parse(text);
      if (!obj || typeof obj !== 'object' || Array.isArray(obj) || Object.keys(obj).length > MAX_KEYS) return json({ ok: false, errors: { _: 'Could not read the request.' } }, 400);
      for (const [k, v] of Object.entries(obj)) raw[k] = typeof v === 'string' ? v : '';
    } else {
      const params = new URLSearchParams(text);
      let n = 0;
      for (const [k, v] of params) { if (++n > MAX_KEYS) return json({ ok: false, errors: { _: 'Could not read the request.' } }, 400); raw[k] = v; }
    }
  } catch {
    return json({ ok: false, errors: { _: 'Could not read the request.' } }, 400);
  }

  if (raw.hp_url) return wantsJson ? json({ ok: true }) : see('/free-read/thanks/'); // honeypot: pretend success

  const values = emptyValues();
  for (const k of fieldNames) values[k] = clean(k, (raw[k] ?? '').slice(0, 700));
  const errors = validate(values);
  const secure = import.meta.env.PROD;

  if (Object.keys(errors).length) {
    if (wantsJson) return json({ ok: false, errors }, 422);
    // Keep the cookie small (browsers cap at about 4 KB): long free-text is trimmed, then dropped if still too big.
    const keep: Partial<Values> = { ...values, what: values.what.slice(0, 300), why: values.why.slice(0, 150) };
    let payload = JSON.stringify({ v: keep, e: errors });
    if (encodeURIComponent(payload).length > 3600) { keep.why = ''; payload = JSON.stringify({ v: keep, e: errors }); }
    if (encodeURIComponent(payload).length > 3600) { keep.what = ''; payload = JSON.stringify({ v: keep, e: errors }); }
    cookies.set('fr_state', payload, { path: '/free-read', maxAge: 300, httpOnly: true, sameSite: 'lax', secure });
    return see('/free-read/#form');
  }

  cookies.delete('fr_state', { path: '/free-read' });
  const first = values.name.split(/\s+/)[0].slice(0, 60);
  if (wantsJson) return json({ ok: true, firstName: first });
  cookies.set('fr_name', first, { path: '/free-read', maxAge: 600, httpOnly: true, sameSite: 'lax', secure });
  return see('/free-read/thanks/');
};
