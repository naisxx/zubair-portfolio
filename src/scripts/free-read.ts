// Free-read form: client-side validation (same rules as the server), counters, sending state, thank-you state,
// and "Australia" switches the site to AUD. Without JS the form posts natively to /api/free-read (serverless function, see functions/): 303 to the thanks page, or a plain error page.
import { validate, helpText, summary, fieldNames, type Values, type Errors } from '../lib/free-read';

const form = document.querySelector<HTMLFormElement>('form[data-free-read]');
if (form) {
  const $ = <T extends HTMLElement>(s: string) => form.querySelector<T>(s);
  const summaryEl = $('[data-summary]')!;
  const summaryText = $('[data-summary-text]')!;
  const submitBtn = $<HTMLButtonElement>('[data-submit]')!;
  const submitLabel = $('[data-submit-label]')!;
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

  // country: Australia -> AUD (anything else -> EUR), with a note
  const country = $<HTMLSelectElement>('[name="country"]')!;
  const note = $('[data-cur-note]')!;
  country.addEventListener('change', () => {
    if (!country.value) { note.textContent = ''; return; }
    document.dispatchEvent(new CustomEvent('inherit:currency', { detail: country.value === 'Australia' ? 'AUD' : 'EUR' }));
    note.textContent = document.documentElement.getAttribute('data-currency') === 'AUD'
      ? 'We will quote you in AUD. The site now shows AUD too.'
      : 'We will quote you in EUR.';
  });

  const reset = () => {
    submitBtn.disabled = false;
    submitBtn.classList.remove('btn-busy');
    submitBtn.removeAttribute('aria-busy');
    submitLabel.textContent = 'Send request';
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = read();
    const errs = validate(v);
    showErrors(errs);
    if (Object.keys(errs).length) return;
    submitBtn.disabled = true;
    submitBtn.classList.add('btn-busy');
    submitBtn.setAttribute('aria-busy', 'true');
    submitLabel.textContent = 'Sending…';
    try {
      const hp = (form.elements.namedItem('hp_url') as HTMLInputElement).value;
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ ...v, hp_url: hp }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        const thanks = document.querySelector<HTMLElement>('[data-thanks]')!;
        thanks.querySelector('[data-first-name]')!.textContent = data.firstName || v.name.trim().split(/\s+/)[0] || 'there';
        document.querySelector<HTMLElement>('[data-form-pane]')!.hidden = true;
        thanks.hidden = false;
        thanks.scrollIntoView({ behavior: 'smooth', block: 'start' });
        thanks.focus({ preventScroll: true });
        return;
      }
      if (data.errors && !data.errors._) showErrors(data.errors);
      else { summaryEl.hidden = false; summaryText.textContent = data.errors?._ || 'Something went wrong. Please try again.'; }
    } catch {
      summaryEl.hidden = false;
      summaryText.textContent = 'We could not reach the server. Check your connection and try again.';
    }
    reset();
  });
}
