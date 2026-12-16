// Scroll-scrubbed cleanup (HOME-V2-SPEC section 6). One passive, rAF-throttled scroll listener.
// The server renders the final state; this only runs the shrink when the section is pinned (desktop, motion on).
const root = document.documentElement;
const sec = document.querySelector<HTMLElement>('[data-scrub="clean"]');
if (sec) {
  const $ = (k: string) => sec.querySelector<HTMLElement>(`[data-cl="${k}"]`)!;
  const countEl = $('count'), barEl = $('bar'), dayEl = $('day'), remEl = $('removed');
  const rows = Array.from(sec.querySelectorAll<HTMLElement>('.cl__ln')).map((el) => ({ el, at: Number(el.dataset.at), num: el.querySelector<HTMLElement>('.cl__n')! }));
  const STAGE = 780, TOP = 64, FROM = 400212, TO = 141880, LH = 23;
  const clamp = (x: number) => Math.max(0, Math.min(1, x));
  const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
  const ease = (x: number) => 1 - Math.pow(1 - x, 3);
  const phone = matchMedia('(max-width: 900px)');
  const finalOnly = () => root.classList.contains('in-motion-off') || phone.matches;
  let last = -1;

  const render = (t: number) => {
    let n = 0, removed = 0;
    for (const { el, at, num } of rows) {
      let h: number, op: number, struck = false;
      if (at < 0) {
        const a = seg(t, -at + 0.1, -at + 0.18);
        h = LH * a; op = a;
        if (a > 0.5) n++;
        num.textContent = a > 0.5 ? String(n) : '';
      } else {
        const p = at ? seg(t, at, at + 0.06) : 0;
        const q = at ? seg(t, at + 0.07, at + 0.14) : 0;
        const k = 1 - ease(q);
        struck = p > 0.3;
        h = LH * k; op = k;
        if (q > 0.5) removed++;
        if (k > 0.5) n++;
        num.textContent = k > 0.5 ? String(n) : '';
      }
      el.style.height = h.toFixed(1) + 'px';
      el.style.opacity = op.toFixed(2);
      el.classList.toggle('is-struck', struck);
    }
    const e = ease(seg(t, 0.02, 0.9));
    countEl.textContent = Math.round(FROM + (TO - FROM) * e).toLocaleString('en-US');
    barEl.style.width = (100 - 64.5 * e).toFixed(1) + '%';
    remEl.textContent = String(removed);
    const day = Math.min(5, 1 + Math.floor(seg(t, 0, 0.92) * 5));
    dayEl.textContent = t >= 0.92 ? 'day 5 · behaviour unchanged, every check green' : `cleanup · day ${day} of 5`;
  };

  const update = () => {
    const fin = finalOnly();
    sec.toggleAttribute('data-final', fin);
    const t = fin ? 1 : clamp((TOP - sec.getBoundingClientRect().top) / Math.max(1, sec.offsetHeight - STAGE));
    if (Math.abs(t - last) < 0.001) return;
    last = t;
    render(t);
    if (fin) for (const { el } of rows) { el.removeAttribute('style'); el.classList.remove('is-struck'); }
  };
  let tick = false;
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(() => { tick = false; update(); }); } }, { passive: true });
  addEventListener('resize', update);
  phone.addEventListener('change', () => { last = -1; update(); });
  new MutationObserver(() => { last = -1; update(); }).observe(root, { attributes: true, attributeFilter: ['class'] });
  update();
}
