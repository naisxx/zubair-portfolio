// Line-by-line handwriting. A note that wraps writes line 1 left to right, then line 2, then line 3, using the RENDERED lines
// (measured after layout, re-measured on resize), not authored breaks. The real text node stays untouched, so screen readers read
// one normal sentence. Each line gets a mask layer whose reveal is driven by one animated number (--t, 0 to 1); CSS plays it.
// Without this script (or without @property support) the old whole-note clip-path write-in applies.
const notes = Array.from(document.querySelectorAll<HTMLElement>('.pen-note'));
const PAD = 8;

function setup(el: HTMLElement) {
  if (el.hasAttribute('data-done')) return;
  const keep = el.style.transform;
  el.style.transform = 'none'; // measure unrotated, in the note's own coordinates
  const base = el.getBoundingClientRect();
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = Array.from(range.getClientRects()).filter((q) => q.width > 0 && q.height > 0).sort((a, b) => a.top - b.top);
  el.style.transform = keep;
  const lines: { t: number; b: number; l: number; r: number }[] = [];
  for (const q of rects) {
    const last = lines[lines.length - 1];
    if (last && (q.top + q.bottom) / 2 < last.b) { last.t = Math.min(last.t, q.top); last.b = Math.max(last.b, q.bottom); last.l = Math.min(last.l, q.left); last.r = Math.max(last.r, q.right); }
    else lines.push({ t: q.top, b: q.bottom, l: q.left, r: q.right });
  }
  if (!lines.length) return;
  const total = lines.reduce((s, l) => s + (l.r - l.l), 0);
  let acc = 0;
  const img: string[] = [], size: string[] = [], pos: string[] = [];
  lines.forEach((l, i) => {
    const w = l.r - l.l, h = l.b - l.t;
    const top = i === 0 ? l.t - base.top - h * 0.5 : ((lines[i - 1].b + l.t) / 2) - base.top;
    const bot = i === lines.length - 1 ? l.b - base.top + h * 0.5 : ((l.b + lines[i + 1].t) / 2) - base.top;
    const s = (acc / total).toFixed(4), d = (w / total).toFixed(4);
    acc += w;
    img.push(`linear-gradient(90deg,#000 calc(clamp(0,(var(--t) - ${s}) / ${d},1)*100%),#0000 0)`);
    size.push(`${(w + PAD * 2).toFixed(1)}px ${(bot - top).toFixed(1)}px`);
    pos.push(`${(l.l - base.left - PAD).toFixed(1)}px ${top.toFixed(1)}px`);
  });
  const set = (k: string, v: string) => { el.style.setProperty(k, v); el.style.setProperty('-webkit-' + k, v); };
  set('mask-image', img.join(','));
  set('mask-size', size.join(','));
  set('mask-position', pos.join(','));
  set('mask-repeat', 'no-repeat');
  el.style.setProperty('mask-clip', 'no-clip');
  const pd = parseFloat(getComputedStyle(el).getPropertyValue('--pd')) || 900;
  el.style.setProperty('--tot', `${Math.round(pd * (1 + 0.3 * (lines.length - 1)))}ms`);
  el.style.setProperty('--st', String(Math.max(6, Math.round(total / 14))));
  el.setAttribute('data-w', '');
}

notes.forEach((el) => el.addEventListener('animationend', () => el.setAttribute('data-done', '')));
const all = () => notes.forEach(setup);
let tick = false;
addEventListener('resize', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; all(); }); } });
all();
document.fonts?.ready.then(all);
