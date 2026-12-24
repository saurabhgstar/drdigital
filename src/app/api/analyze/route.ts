import { NextResponse } from 'next/server';
import { z } from 'zod';
import { analyze } from '../../../lib/analyzer';
import { q, newId } from '../../../lib/db';
import { getUser, isTeam } from '../../../lib/auth';
import { rateLimit } from '../../../lib/rateLimit';

export const runtime = 'nodejs';
export const maxDuration = 120;

const Body = z.object({
  url: z.string().min(3).max(300),
  keyword: z.string().max(80).optional().nullable(),
  location: z.string().max(4).optional(),
});

export async function POST(req: Request) {
  const user = await getUser();
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  // Public visitors: 5 reports per hour per IP. Team members are not limited.
  if (!isTeam(user) && !rateLimit(`analyze:${ip}`, 5, 60 * 60 * 1000)) {
    return NextResponse.json({ error: 'You have reached the free limit of 5 reports per hour. Please try again later or contact us.' }, { status: 429 });
  }
  let body: z.infer<typeof Body>;
  try {
    body = Body.parse(await req.json());
  } catch {
    return NextResponse.json({ error: 'Please enter a valid website address.' }, { status: 400 });
  }
  // Run in the background: Google PageSpeed can take over a minute, longer than the hosting proxy waits for one request.
  const job = newId('j_');
  JOBS.set(job, { status: 'running', at: Date.now() });
  (async () => {
    try {
      const result = await analyze({ url: body.url, keyword: body.keyword, location: body.location });
      const id = newId('a_');
      await q('INSERT INTO analyses (id, url, host, score, data, created_by) VALUES ($1,$2,$3,$4,$5,$6)', [id, result.finalUrl, result.host, result.score, JSON.stringify(result), user?.id ?? null]);
      JOBS.set(job, { status: 'done', id, at: Date.now() });
    } catch (e: any) {
      JOBS.set(job, { status: 'error', error: friendly(e), at: Date.now() });
    }
  })();
  return NextResponse.json({ job });
}

/** Poll a background analysis: { status: 'running' | 'done' | 'error', id?, error? } */
export async function GET(req: Request) {
  const job = new URL(req.url).searchParams.get('job') || '';
  const j = JOBS.get(job);
  if (!j) return NextResponse.json({ status: 'error', error: 'This analysis has expired. Please run it again.' }, { status: 404 });
  return NextResponse.json({ status: j.status, id: j.id, error: j.error });
}

type Job = { status: 'running' | 'done' | 'error'; id?: string; error?: string; at: number };
const g = globalThis as any;
const JOBS: Map<string, Job> = g.__ddaJobs || (g.__ddaJobs = new Map());
setInterval(() => { const cut = Date.now() - 30 * 60 * 1000; for (const [k, v] of JOBS) if (v.at < cut) JOBS.delete(k); }, 10 * 60 * 1000).unref?.();

function friendly(e: any) {
  return e?.name === 'AbortError' ? 'The website took too long to respond.' : e?.cause?.code === 'ENOTFOUND' || /ENOTFOUND|could not be found/i.test(String(e?.message)) ? 'We could not find that website. Please check the address.' : /fetch failed|ECONNREFUSED|ECONNRESET|certificate/i.test(String(e?.message) + String(e?.cause?.code)) ? 'We could not connect to that website. Please check it is online.' : e?.message || 'We could not analyze that website.';
}
