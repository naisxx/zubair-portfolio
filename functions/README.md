# Free-read endpoint (serverless, not deployed yet)

The site itself is pure static output (`dist/`). The only server-side piece is the `POST /api/free-read` endpoint behind the
free-read form. It lives here so any static host can run it:

| File | Role |
|---|---|
| `_lib/free-read-handler.ts` | Host-agnostic logic: rate limit, Origin check, 413/400 size and shape limits, validation (shared with the browser via `src/lib/free-read.ts`), 422 with field errors. Web-standard `Request` in, `Response` out. |
| `api/free-read.ts` | Thin Cloudflare Pages Functions adapter. |

Behaviour: JSON clients (the form with JS) get JSON (`200 {ok,firstName}`, `422 {ok:false,errors}`, `413`, `429`, `403`). A plain
HTML form post (no JS) gets a `303` to `/free-read/thanks/?n=<first name>`, or a small standalone error page (with a link back) on failure.
Nothing is stored or sent yet (`TODO(INH-1)` in the handler): wire storage / notification there.

## Wire it at deploy

**Cloudflare Pages** (matches the layout as is): build command `npm run build`, output directory `dist`. Keep `functions/` at the
project root; Pages picks up `functions/api/free-read.ts` automatically. `public/_headers` and `public/_redirects` are honoured.
Rate limiting here is in-memory per isolate; add a Cloudflare rate-limiting rule for `/api/free-read`.

**Netlify**: output `dist`. Create `netlify/functions/free-read.ts`:

```ts
import { handleFreeRead } from '../../functions/_lib/free-read-handler.ts';
export default (req: Request, ctx: { ip: string }) => handleFreeRead(req, { ip: ctx.ip });
export const config = { path: '/api/free-read' };
```

**Vercel**: output `dist`, framework preset Astro (static). Create `api/free-read.ts`:

```ts
import { handleFreeRead } from '../functions/_lib/free-read-handler.ts';
export const POST = (req: Request) => handleFreeRead(req);
```

`_redirects` and `_headers` are Cloudflare/Netlify files; on Vercel translate them into `vercel.json` (`redirects`, `headers`).
If the site is served from a domain other than the request host (for example a separate preview domain), pass
`allowedHosts: ['other.example']` to `handleFreeRead`.

## Local testing

`npm run build && npm run preview` serves `dist/` and routes `POST /api/free-read` through the same handler (see `scripts/preview.mjs`),
so both the no-JS form post and the JS flow work locally.

Rate limiting keys on the `ip` option only. The handler ignores `X-Forwarded-For` (client-controlled). An adapter that passes no `ip` puts every visitor in one shared bucket, so always pass the platform's real client IP (and prefer the host's edge rate limiter).
