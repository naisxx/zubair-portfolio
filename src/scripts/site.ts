// Inherit site behaviour: theme, motion, header, reveals, phone menu. Vanilla, no dependencies.
const root = document.documentElement;
const $$ = <T extends HTMLElement = HTMLElement>(s: string) => Array.from(document.querySelectorAll<T>(s));
const store = (k: string, v: string) => { try { localStorage.setItem(k, v); } catch (e) { /* private mode */ } };
const motionOn = () => !root.classList.contains('in-motion-off');

/* ---- Theme (circular View Transition reveal, instant fallback) ---- */
function syncTheme() {
  const dark = root.getAttribute('data-theme') === 'dark';
  const label = dark ? 'Switch to light mode' : 'Switch to dark mode';
  $$('.iconbtn[data-theme-toggle]').forEach((b) => { b.setAttribute('aria-label', label); b.setAttribute('title', label); });
  $$('[data-theme-label]').forEach((l) => { l.textContent = dark ? 'Switch to light theme' : 'Switch to dark theme'; });
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0F1311' : '#F4F2EC');
}
function toggleTheme(ev: Event) {
  const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
  store('inherit-theme', next);
  const apply = () => { root.setAttribute('data-theme', next); syncTheme(); };
  const vt = (document as any).startViewTransition?.bind(document);
  if (!vt || !motionOn()) { apply(); return; }
  const me = ev as MouseEvent;
  const r0 = (ev.currentTarget as HTMLElement).getBoundingClientRect();
  const x = me.clientX || r0.left + r0.width / 2;
  const y = me.clientY || r0.top + r0.height / 2;
  const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.setAttribute('data-vt', 'theme');
  const t = vt(apply);
  t.ready.then(() => root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
    { duration: 650, easing: 'cubic-bezier(0.16, 1, 0.3, 1)', pseudoElement: '::view-transition-new(root)' },
  )).catch(() => {});
  t.finished.finally(() => root.removeAttribute('data-vt'));
}
$$('[data-theme-toggle]').forEach((b) => b.addEventListener('click', toggleTheme));
syncTheme();

/* ---- Motion switch ---- */
function syncMotion() {
  const on = motionOn();
  $$('[data-motion-toggle]').forEach((b) => b.setAttribute('aria-checked', String(on)));
  $$('[data-motion-label]').forEach((l) => { l.textContent = l.dataset.motionLabel === 'short' ? (on ? 'on' : 'off') : on ? 'motion: on' : 'motion: off'; });
  if (!on) $$('[data-reveal]').forEach((e) => e.setAttribute('data-in', ''));
}
$$('[data-motion-toggle]').forEach((b) => b.addEventListener('click', () => {
  root.classList.toggle('in-motion-off');
  store('inherit-motion', motionOn() ? 'on' : 'off');
  syncMotion();
}));
syncMotion();

/* ---- Header: hide on scroll down, return on scroll up ---- */
const hdr = document.querySelector<HTMLElement>('[data-header]');
let lastY = scrollY;
let tick = false;
addEventListener('scroll', () => {
  if (tick || !hdr) return;
  tick = true;
  requestAnimationFrame(() => {
    tick = false;
    const y = scrollY;
    if (root.classList.contains('in-menu-lock')) { lastY = y; return; }
    if (Math.abs(y - lastY) > 4) hdr.classList.toggle('is-hidden', y > lastY && y > 240 && motionOn());
    if (y < 240) hdr.classList.remove('is-hidden');
    lastY = y;
  });
}, { passive: true });
hdr?.addEventListener('focusin', () => hdr.classList.remove('is-hidden'));

/* ---- Scroll reveals (once per element) ---- */
// The giant section words are clipped to zero height before they play, and clipped targets never report
// as intersecting, so those use a cheap rect check on scroll; everything else uses IntersectionObserver.
const els = $$('[data-reveal]:not([data-in])');
const words = els.filter((e) => e.dataset.reveal === 'word');
const rest = els.filter((e) => e.dataset.reveal !== 'word');
const stamps = $$('.in-stamp');
if (!('IntersectionObserver' in window)) { els.forEach((e) => e.setAttribute('data-in', '')); stamps.forEach((e) => e.setAttribute('data-in', '')); }
else {
  const reveal = (en: IntersectionObserverEntry[], o: IntersectionObserver) => en.forEach((x) => {
    if (x.isIntersecting) { (x.target.hasAttribute('data-sentinel') ? x.target.parentElement! : x.target).setAttribute('data-in', ''); o.unobserve(x.target); }
  });
  // Timed sequences (pen marks and notes, the teal band) start only when their trigger is well inside the screen: with the generic
  // zone (bottom 8%) they played out while barely visible and were finished before the reader got there (INH-19).
  const timed = (e: HTMLElement) => e.dataset.reveal === 'pen' || e.dataset.reveal === 'band';
  const io = new IntersectionObserver(reveal, { rootMargin: '0px 0px -8% 0px', threshold: 0.01 });
  const ioTimed = new IntersectionObserver(reveal, { rootMargin: '0px 0px -35% 0px', threshold: 0 });
  // the band is 950 px tall and its panel is clipped until it plays, so a sentinel near its top is observed instead
  rest.forEach((e) => { if (e.dataset.reveal === 'band') ioTimed.observe(e.querySelector('[data-sentinel]') || e); else (timed(e) ? ioTimed : io).observe(e); });
  // Stickers (every .in-stamp, any page) peel on when scrolled into view; siblings stagger a little
  const ioStamp = new IntersectionObserver(reveal, { rootMargin: '0px 0px -12% 0px', threshold: 0.01 });
  stamps.forEach((e) => { e.style.setProperty('--sd', Array.from(e.parentElement!.children).filter((c) => c.classList.contains('in-stamp')).indexOf(e) * 140 + 'ms'); ioStamp.observe(e); });
  let pending = words.slice();
  let wtick = false;
  const checkWords = () => {
    wtick = false;
    pending = pending.filter((e) => {
      if (e.getBoundingClientRect().top < innerHeight * 0.92) { e.setAttribute('data-in', ''); return false; }
      return true;
    });
    if (!pending.length) removeEventListener('scroll', onWordScroll);
  };
  const onWordScroll = () => { if (!wtick) { wtick = true; requestAnimationFrame(checkWords); } };
  addEventListener('scroll', onWordScroll, { passive: true });
  checkWords();
}

/* ---- Phone menu (design/phone-menu.md): focus trap, inert background, Esc, scroll lock ---- */
const menu = document.getElementById('in-menu');
const btn = document.getElementById('in-menu-btn');
if (menu && btn) {
  const closeBtn = menu.querySelector<HTMLElement>('[data-menu-close]')!;
  const desktop = matchMedia('(min-width: 768px)');
  const FOCUSABLE = 'a[href],button:not([disabled]),[tabindex]:not([tabindex="-1"])';
  const background = () => Array.from(document.querySelectorAll<HTMLElement>('.site > :not(#in-menu)'));
  let isOpen = false;
  const open = () => {
    if (isOpen) return;
    isOpen = true;
    hdr?.classList.remove('is-hidden');
    menu.inert = false;
    background().forEach((el) => { el.inert = true; });
    root.classList.add('in-menu-lock');
    btn.setAttribute('aria-expanded', 'true');
    menu.classList.add('is-open');
    closeBtn.focus();
  };
  const close = (returnFocus = true) => {
    if (!isOpen) return;
    isOpen = false;
    menu.classList.remove('is-open');
    menu.inert = true;
    background().forEach((el) => { el.inert = false; });
    root.classList.remove('in-menu-lock');
    btn.setAttribute('aria-expanded', 'false');
    hdr?.classList.remove('is-hidden');
    if (returnFocus) btn.focus();
  };
  btn.addEventListener('click', () => (isOpen ? close() : open()));
  closeBtn.addEventListener('click', () => close());
  menu.addEventListener('click', (e) => { if ((e.target as HTMLElement).closest('a[href]')) close(false); });
  document.addEventListener('keydown', (e) => {
    if (!isOpen) return;
    if (e.key === 'Escape') { e.preventDefault(); close(); return; }
    if (e.key !== 'Tab') return;
    const items = Array.from(menu.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((el) => el.offsetParent !== null);
    if (!items.length) { e.preventDefault(); return; }
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  });
  desktop.addEventListener('change', (e) => { if (e.matches) close(false); });
  addEventListener('pageshow', (e) => { if (e.persisted) close(false); });
}

