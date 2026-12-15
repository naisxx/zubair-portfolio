import type { APIRoute } from 'astro';
import { emptyValues, fieldNames, validate, type Values } from '../../lib/free-read';
export const prerender = false;

// JSON clients (Accept: application/json or a JSON body) get JSON. Native form posts get a 303:
// success -> /free-read/thanks/, errors -> /free-read/ with the values and messages in a short-lived cookie.
// TODO(INH-1): store/forward the submission (pipeline sheet, notification, confirmation email with the NDA).
// Nothing is stored or sent here, and there are no secrets in this file.

const hits = new Map<string, number[]>(); // naive in-memory rate limit; use the host's edge limiter in production
const limited = (ip: string) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 6;
};
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export const POST: APIRoute = async ({ request, redirect, cookies, clientAddress }) => {
  const isJson = (request.headers.get('content-type') || '').includes('json') || (request.headers.get('accept') || '').includes('application/json');
  const raw: Record<string, string> = {};
  try {
    if ((request.headers.get('content-type') || '').includes('json')) {
      for (const [k, v] of Object.entries(await request.json())) raw[k] = String(v ?? '');
    } else {
      (await request.formData()).forEach((v, k) => { if (typeof v === 'string') raw[k] = v; });
    }
  } catch {
    return json({ ok: false, errors: { _: 'Could not read the request.' } }, 400);
  }

  if (raw.hp_url) return isJson ? json({ ok: true }) : redirect('/free-read/thanks/', 303); // honeypot: pretend success
  let ip = 'unknown'; try { ip = clientAddress; } catch { /* not available in some adapters */ }
  if (limited(ip)) return isJson ? json({ ok: false, errors: { _: 'Too many requests. Try again in a minute.' } }, 429) : redirect('/free-read/?busy=1', 303);

  const values = emptyValues();
  for (const k of fieldNames) values[k] = (raw[k] ?? '').toString().slice(0, 600);
  if (!raw.consent) values.consent = '';
  const errors = validate(values);

  if (Object.keys(errors).length) {
    if (isJson) return json({ ok: false, errors }, 422);
    cookies.set('fr_state', JSON.stringify({ v: values, e: errors }), { path: '/free-read', maxAge: 300, httpOnly: true, sameSite: 'lax' });
    return redirect('/free-read/#form', 303);
  }

  cookies.delete('fr_state', { path: '/free-read' });
  const first = values.name.trim().split(/\s+/)[0].slice(0, 60);
  if (isJson) return json({ ok: true, firstName: first });
  cookies.set('fr_name', first, { path: '/free-read', maxAge: 600, httpOnly: true, sameSite: 'lax' });
  return redirect('/free-read/thanks/', 303);
};
