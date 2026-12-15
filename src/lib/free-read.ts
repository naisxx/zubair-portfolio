// Shared by the server endpoint (src/pages/api/free-read.ts), the SSR page and the browser script,
// so a visitor sees identical rules and wording with and without JavaScript.
export const FREE_MAIL = ['gmail.com', 'googlemail.com', 'yahoo.com', 'hotmail.com', 'outlook.com', 'live.com', 'icloud.com', 'me.com', 'aol.com', 'proton.me', 'protonmail.com', 'gmx.com', 'gmx.de', 'web.de', 'mail.com', 'yandex.com'];

export const roles = ['CTO', 'CEO', 'Head of Engineering', 'Investor or acquirer', 'Other'];
export const countries = ['Germany', 'Netherlands', 'United Kingdom', 'France', 'Austria', 'Switzerland', 'Belgium', 'Denmark', 'Sweden', 'Norway', 'Finland', 'Ireland', 'Spain', 'Italy', 'Poland', 'Australia', 'Other'];
export const needs = ['AI integration', 'Cleanup', 'Takeover', 'Not sure'];
export const sizes = ['Under 20k lines', '20–50k', '50–100k', '100k+', "Don't know"];
export const hosts = ['GitHub', 'GitLab', 'Azure DevOps', 'Bitbucket', 'Other'];

export const maxLen: Record<string, number> = { name: 200, email: 254, company: 200, website: 200, what: 500, stack: 200, why: 300 };
export const fieldNames = ['name', 'email', 'company', 'website', 'role', 'country', 'need', 'what', 'size', 'stack', 'host', 'why', 'nda', 'consent'] as const;
export type Values = Record<(typeof fieldNames)[number], string>;
export type Errors = Partial<Record<(typeof fieldNames)[number], string>>;

export const emptyValues = (): Values => Object.fromEntries(fieldNames.map((k) => [k, ''])) as Values;

// Control characters: every C0 code except tab/newline in multi-line (carriage returns are always stripped) fields, plus DEL.
const isControl = (c: number, keepWhitespace: boolean) => (c < 32 && !(keepWhitespace && (c === 9 || c === 10))) || c === 127;

/** Strip control characters. Single-line fields also lose newlines and tabs (replaced by a space). */
export function clean(k: string, val: string): string {
  const multi = k === 'what' || k === 'why';
  let out = '';
  for (const ch of val) {
    if (isControl(ch.charCodeAt(0), multi)) { if (!multi) out += ' '; } else out += ch;
  }
  return multi ? out : out.replace(/ {2,}/g, ' ').trim();
}

export function validate(v: Partial<Values>): Errors {
  const e: Errors = {};
  const get = (k: keyof Values) => (v[k] ?? '').trim();
  if (!get('name')) e.name = 'Please tell us your name.';
  const email = get('email');
  if (!email) e.email = 'We need an email to send the read to.';
  else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) e.email = 'That email address looks incomplete.';
  else if (FREE_MAIL.includes(email.split('@')[1].toLowerCase())) e.email = 'Please use your work email so we can verify the company.';
  if (!get('company')) e.company = 'Which company is the codebase for?';
  const site = get('website');
  const hasScheme = /^[a-z][a-z0-9+.-]*:/i.test(site);
  if (!site) e.website = 'Add the company website, even a landing page.';
  // http(s) only: "javascript:alert(1).x" and other schemes are rejected
  else if ((hasScheme && !/^https?:\/\//i.test(site)) || !/^(https?:\/\/)?[^\s.:/]+\.[^\s]{2,}$/i.test(site)) e.website = "That doesn't look like a web address.";
  if (!roles.includes(get('role'))) e.role = 'Choose the closest role.';
  if (!countries.includes(get('country'))) e.country = 'Choose a country, so we quote in the right currency.';
  if (!needs.includes(get('need'))) e.need = 'Pick one, or "Not sure".';
  if (get('size') && !sizes.includes(get('size'))) e.size = 'Choose one of the listed sizes.';
  if (get('host') && !hosts.includes(get('host'))) e.host = 'Choose one of the listed hosts.';
  if (!get('what')) e.what = 'One or two sentences is plenty.';
  if (v.consent !== 'yes') e.consent = 'We need your consent to reply.';
  if (v.nda && v.nda !== 'yes') e.nda = 'Invalid value.';
  for (const [k, max] of Object.entries(maxLen)) if ((v[k as keyof Values] ?? '').length > max) e[k as keyof Values] = `Keep this under ${max} characters.`;
  return e;
}

export const helpText: Partial<Record<keyof Values, string>> = {
  email: 'Free-mail addresses are flagged; a work address gets a faster reply.',
  what: 'What it does and who uses it. 500 characters max.',
  why: 'The most useful answer for us. 300 characters max.',
};
export const summary = (n: number) => (n === 1 ? '1 field needs a look.' : `${n} fields need a look.`);
