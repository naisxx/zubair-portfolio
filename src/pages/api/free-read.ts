import type { APIRoute } from 'astro';
export const prerender = false;

// Free-mail domains are flagged, not rejected (spec: "reject with a polite message, or flag").
const FREE_MAIL = new Set(['gmail.com', 'googlemail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'aol.com', 'proton.me', 'protonmail.com', 'gmx.com', 'gmx.de', 'mail.com', 'yandex.com']);
const required = ['name', 'email', 'company', 'role', 'country', 'need', 'about', 'consent'] as const;
const limits: Record<string, number> = { name: 200, email: 254, company: 300, about: 500, prompted: 300, stack: 200 };

export const POST: APIRoute = async ({ request, redirect }) => {
  const ct = request.headers.get('content-type') || '';
  const isForm = ct.includes('form');
  let data: Record<string, string> = {};
  try {
    if (isForm) { const f = await request.formData(); f.forEach((v, k) => { if (typeof v === 'string') data[k] = v.trim(); }); }
    else data = Object.fromEntries(Object.entries(await request.json()).map(([k, v]) => [k, String(v ?? '').trim()]));
  } catch { return json({ ok: false, errors: { _: 'Could not read the request.' } }, 400); }

  if (data.website) return isForm ? redirect('/free-read/thanks/', 303) : json({ ok: true }); // honeypot: pretend success

  const errors: Record<string, string> = {};
  for (const k of required) if (!data[k]) errors[k] = 'This field is required.';
  for (const [k, max] of Object.entries(limits)) if ((data[k] || '').length > max) errors[k] = `Keep this under ${max} characters.`;
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) errors.email = 'Enter a valid email address.';
  if (Object.keys(errors).length) {
    return isForm ? redirect('/free-read/?error=1', 303) : json({ ok: false, errors }, 422);
  }

  const freeEmail = FREE_MAIL.has(data.email.split('@')[1]?.toLowerCase());
  // TODO(INH-1): store/forward the submission (pipeline sheet, notification, confirmation email).
  // Nothing is sent or stored here; no secrets. Add rate limiting at the host/edge.
  return isForm ? redirect('/free-read/thanks/', 303) : json({ ok: true, freeEmail });
};

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json' } });
