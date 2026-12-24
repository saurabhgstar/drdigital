'use server';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { q, one, newId } from '../../../../../lib/db';
import { getUser, isTeam } from '../../../../../lib/auth';
import { rateLimit } from '../../../../../lib/rateLimit';
import { headers } from 'next/headers';
import { notifyLead } from '../../../../../lib/mailer';

export async function attachToClient(fd: FormData) {
  const user = await getUser();
  if (!isTeam(user)) redirect('/login');
  const id = String(fd.get('id') || '');
  const clientId = String(fd.get('clientId') || '') || null;
  const preparedFor = String(fd.get('preparedFor') || '').slice(0, 80) || null;
  if (clientId && !(await one('SELECT id FROM clients WHERE id = $1', [clientId]))) throw new Error('Unknown client');
  await q('UPDATE analyses SET client_id = $1, prepared_for = $2, created_by = COALESCE(created_by, $3) WHERE id = $4', [clientId, preparedFor, user!.id, id]);
  redirect(`/seo-analyzer/report/${id}?saved=1`);
}

const Lead = z.object({ id: z.string().max(40), name: z.string().trim().min(1).max(80), email: z.string().trim().email().max(120), phone: z.string().trim().max(30).optional() });

const backTo = (_fd: FormData) => '/seo-analyzer/report';

export async function submitLead(fd: FormData) {
  const base = backTo(fd);
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const parsed = Lead.safeParse({ id: fd.get('id'), name: fd.get('name'), email: fd.get('email'), phone: fd.get('phone') || undefined });
  if (!parsed.success) redirect(`${base}/${String(fd.get('id'))}`);
  if (!rateLimit(`lead:${ip}`, 10, 60 * 60 * 1000)) redirect(`${base}/${parsed.data.id}?lead=1`);
  const a = await one<any>('SELECT url FROM analyses WHERE id = $1', [parsed.data.id]);
  await q('INSERT INTO leads (id, analysis_id, name, email, phone, website) VALUES ($1,$2,$3,$4,$5,$6)', [newId('l_'), a ? parsed.data.id : null, parsed.data.name, parsed.data.email, parsed.data.phone ?? null, a?.url ?? null]);
  notifyLead({ name: parsed.data.name, email: parsed.data.email, phone: parsed.data.phone, website: a?.url, source: 'report', message: 'Requested a call about their Website Analyzer report.' });
  redirect(`${base}/${parsed.data.id}?lead=1`);
}
