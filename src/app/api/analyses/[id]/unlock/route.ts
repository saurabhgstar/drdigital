import { NextResponse } from 'next/server';
import { headers } from 'next/headers';
import { z } from 'zod';
import { one, q, newId } from '../../../../../lib/db';
import { rateLimit } from '../../../../../lib/rateLimit';
import { notifyLead } from '../../../../../lib/mailer';

export const runtime = 'nodejs';

const Body = z.object({
  name: z.string().trim().min(1, 'Please enter your name.').max(80),
  email: z.string().trim().toLowerCase().email('Please enter a valid email.').max(120),
  phone: z.string().trim().min(7, 'Please enter a valid phone number.').max(30).regex(/^[+\d][\d\s().-]{5,}$/, 'Please enter a valid phone number.'),
  company: z.string().trim().max(100).optional().nullable(),
  review: z.boolean().optional(),
  source: z.enum(['pdf', 'review']).optional(),
});

/** Saves the visitor as a lead and unlocks this report's PDF in their browser. */
export async function POST(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const a = await one<any>('SELECT id, url FROM analyses WHERE id = $1', [id]);
  if (!a) return NextResponse.json({ error: 'Report not found.' }, { status: 404 });
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  if (!rateLimit(`unlock:${ip}`, 20, 60 * 60 * 1000)) return NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return NextResponse.json({ error: parsed.error.issues[0]?.message || 'Please check your details.' }, { status: 400 });
  const d = parsed.data;
  const leadId = newId('l_');
  const message = [d.company ? `Company: ${d.company}` : null, d.source === 'review' ? 'Asked for a free expert review.' : d.review ? 'Downloaded the PDF and asked for a free fix plan.' : 'Downloaded the PDF.'].filter(Boolean).join('\n');
  await q('INSERT INTO leads (id, analysis_id, name, email, phone, website, source, message) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)',
    [leadId, id, d.name, d.email, d.phone, a.url, d.source === 'review' ? 'review' : 'pdf', message]);
  notifyLead({ name: d.name, email: d.email, phone: d.phone, website: a.url, source: d.source === 'review' ? 'review' : 'pdf', message });
  const res = NextResponse.json({ ok: true });
  res.cookies.set(`dda_pdf_${id}`, leadId, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 90 });
  return res;
}
