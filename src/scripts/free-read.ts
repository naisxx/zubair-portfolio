// Free-read form: client-side validation, counters, then opens the visitor's email app with a filled-in message (mailto:).
// There is no server: the visitor presses send themselves. Without JS the form's mailto: action does the same as plain text.
import { validate, helpText, summary, fieldNames, type Values, type Errors } from '../lib/free-read';

const form = document.querySelector<HTMLFormElement>('form[data-free-read]');
if (form) {
  const $ = <T extends HTMLElement>(s: string) => form.querySelector<T>(s);
  const summaryEl = $('[data-summary]')!;
  const summaryText = $('[data-summary-text]')!;
  const read = (): Values => {
    const fd = new FormData(form);
    const v = {} as Values;
    for (const k of fieldNames) v[k] = (fd.get(k) as string) ?? '';
    return v;
  };

  // aria-describedby only while the help span has text (an empty description is noise for screen readers)
  const toggleDesc = (el: Element | null | undefined, id: string, on: boolean) => { if (!el) return; if (on) el.setAttribute('aria-describedby', id); else el.removeAttribute('aria-describedby'); };
  const setError = (k: string, msg: string) => {
    if (k === 'consent') {
      const box = $('[data-consent-err]')!;
      box.hidden = !msg;
      $('#h-consent')!.textContent = msg;
      $('[name="consent"]')?.setAttribute('aria-invalid', msg ? 'true' : 'false');
      toggleDesc($('[name="consent"]'), 'h-consent', !!msg);
      return;
    }
    const input = form.querySelector<HTMLElement>(`[name="${k}"]`);
    const field = input?.closest<HTMLElement>('.in-field');
    if (!field) return;
    field.classList.toggle('in-field--error', !!msg);
    const help = form.querySelector<HTMLElement>(`#h-${k}`);
    if (help) help.textContent = msg || (helpText as Record<string, string>)[k] || ' ';
    const hasHelp = !!(msg || (helpText as Record<string, string>)[k]);
    toggleDesc(k === 'need' ? field : input, 'h-' + k, hasHelp);
    form.querySelectorAll<HTMLElement>(`[name="${k}"]`).forEach((el) => {
      if (el.getAttribute('type') !== 'radio') el.setAttribute('aria-invalid', msg ? 'true' : 'false');
    });
  };
  const showErrors = (errs: Errors, focus = true) => {
    for (const k of fieldNames) setError(k, errs[k] ?? '');
    const n = Object.keys(errs).length;
    summaryEl.hidden = n === 0;
    summaryText.textContent = n ? summary(n) : '';
    if (n && focus) {
      const first = fieldNames.find((k) => errs[k]);
      form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    }
  };

  // character counters
  form.querySelectorAll<HTMLElement>('[data-count]').forEach((c) => {
    const ta = form.querySelector<HTMLTextAreaElement>(`[name="${c.dataset.count}"]`)!;
    const upd = () => { c.textContent = `${ta.value.length} / ${c.dataset.max}`; };
    ta.addEventListener('input', upd);
    upd();
  });

  // clear a field's error as soon as it is edited
  form.addEventListener('input', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name && t.closest('.in-field--error')) setError(t.name, '');
  });
  form.addEventListener('change', (e) => {
    const t = e.target as HTMLInputElement;
    if (t.name === 'consent' && t.checked) setError('consent', '');
    if (t.name === 'need') setError('need', '');
  });

  // Compact plain-text body. The consent line comes first so truncation can never cut it. Empty fields are skipped.
  // Textarea line breaks are kept as CRLF (what mail programs expect in mailto: URLs).
  const labels: Record<string, string> = { name: 'Name', email: 'Email', company: 'Company', website: 'Site', role: 'Role', country: 'Country', need: 'Need', what: 'Codebase', size: 'Size', stack: 'Stack', host: 'Host', why: 'Why now', nda: 'NDA' };
  const MAX_URL = 2000;
  const crlf = (t: string) => t.replace(/\r\n|\r|\n/g, '\r\n');
  const display = (k: string, val: string) => (k === 'nda' ? 'yes' : crlf(val));
  const buildDetails = (v: Values) => {
    const lines = ['Privacy policy: agreed'];
    for (const k of fieldNames) {
      if (k === 'consent' || !v[k].trim()) continue;
      const val = display(k, v[k].trim());
      lines.push(val.includes('\r\n') ? `${labels[k]}:\r\n${val}` : `${labels[k]}: ${val}`);
    }
    return lines.join('\r\n');
  };
  const buildMailto = (to: string, subject: string, body: string) => `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  const LONG_BODY = 'Details pasted below (copied from the form).\r\n\r\n';

  const thanks = document.querySelector<HTMLElement>('[data-thanks]')!;
  const copyBtn = thanks.querySelector<HTMLButtonElement>('[data-copy]')!;
  const copyLabel = thanks.querySelector<HTMLElement>('[data-copy-label]')!;
  const copyStatus = thanks.querySelector<HTMLElement>('[data-copy-status]')!;
  const fallback = thanks.querySelector<HTMLElement>('[data-copy-fallback]')!;
  const copyText = thanks.querySelector<HTMLTextAreaElement>('[data-copy-text]')!;
  let copyTimer: number | undefined;
  const flash = (ok: boolean) => {
    clearTimeout(copyTimer);
    copyLabel.textContent = ok ? 'Copied' : 'Copy details';
    copyStatus.textContent = ok ? 'Copied to clipboard.' : 'Could not copy. Select the text below and copy it.';
    if (ok) copyTimer = window.setTimeout(() => { copyLabel.textContent = 'Copy details'; copyStatus.textContent = ''; }, 3000);
  };
  const doCopy = async () => {
    try {
      if (!navigator.clipboard?.writeText) throw new Error('no clipboard');
      await navigator.clipboard.writeText(copyText.value);
      fallback.hidden = true;
      flash(true);
    } catch {
      fallback.hidden = false;
      copyText.focus();
      copyText.select();
      flash(false);
    }
  };
  copyBtn.addEventListener('click', doCopy);

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = read();
    const errs = validate(v);
    showErrors(errs);
    if (Object.keys(errs).length) return;
    const subject = `Free codebase read: ${v.company.trim() || v.name.trim()}`;
    const details = buildDetails(v);
    copyText.value = `Subject: ${subject}\r\n\r\n${details}`;
    let url = buildMailto(form.dataset.mailto || '', subject, details);
    const long = url.length > MAX_URL;
    if (long) url = buildMailto(form.dataset.mailto || '', subject, LONG_BODY);
    const first = v.name.trim().split(/\s+/)[0] || 'there';
    const cut = first.length > 30;
    thanks.querySelector('[data-first-name]')!.textContent = cut ? first.slice(0, 30) + '…' : first;
    thanks.querySelector<HTMLElement>('[data-stop]')!.hidden = cut; // the ellipsis already ends the heading
    thanks.querySelector<HTMLElement>('[data-note-short]')!.hidden = long;
    thanks.querySelector<HTMLElement>('[data-note-long]')!.hidden = !long;
    fallback.hidden = true;
    copyLabel.textContent = 'Copy details';
    copyStatus.textContent = '';
    thanks.hidden = false;
    thanks.scrollIntoView({ behavior: 'smooth', block: 'start' });
    thanks.focus({ preventScroll: true });
    window.location.href = url;
  });
}
