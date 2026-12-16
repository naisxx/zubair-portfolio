// Cloudflare Pages Functions adapter: served at POST /api/free-read when this folder sits at the project root.
// All logic is in ../_lib/free-read-handler.ts (host-agnostic). See functions/README.md for Netlify and Vercel.
import { handleFreeRead } from '../_lib/free-read-handler.ts';

export const onRequest = (ctx: { request: Request }) =>
  handleFreeRead(ctx.request, { ip: ctx.request.headers.get('cf-connecting-ip') || undefined });
