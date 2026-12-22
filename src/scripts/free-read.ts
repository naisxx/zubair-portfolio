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

  // Plain-text body: one "Label: value" line per answered field, CRLF line breaks (what mail programs expect in mailto: URLs).
  const labels: Record<string, string> = { name: 'Name', email: 'Work email', company: 'Company', website: 'Website', role: 'Role', country: 'Country', need: 'What do you need?', what: 'What the codebase does', size: 'Approximate size', stack: 'Main stack', host: 'Repository host', why: 'What prompted this now?', nda: 'NDA before access', consent: 'Privacy policy' };
  const display = (k: string, val: string) => (k === 'nda' ? 'Yes, please' : k === 'consent' ? 'Agreed' : val.replace(/\r?\n/g, ' '));
  const buildMailto = (to: string, v: Values) => {
    const lines = fieldNames.filter((k) => v[k].trim()).map((k) => `${labels[k]}: ${display(k, v[k].trim())}`);
    const subject = `Free codebase read: ${v.company.trim()}`;
    return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(lines.join('\r\n'))}`;
  };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = read();
    const errs = validate(v);
    showErrors(errs);
    if (Object.keys(errs).length) return;
    const url = buildMailto(form.dataset.mailto || '', v);
    const thanks = document.querySelector<HTMLElement>('[data-thanks]')!;
    thanks.querySelector('[data-first-name]')!.textContent = v.name.trim().split(/\s+/)[0] || 'there';
    document.querySelector<HTMLElement>('[data-form-pane]')!.hidden = true;
    thanks.hidden = false;
    thanks.scrollIntoView({ behavior: 'smooth', block: 'start' });
    thanks.focus({ preventScroll: true });
    window.location.href = url;
  });
}
