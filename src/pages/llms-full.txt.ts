/** /llms-full.txt: site summary for AI assistants (llmstxt.org). Content: src/lib/llms.ts. */
import type { APIRoute } from 'astro';
import { buildLlms } from '../lib/llms';

export const prerender = true;

export const GET: APIRoute = async () =>
  new Response(await buildLlms(true), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
