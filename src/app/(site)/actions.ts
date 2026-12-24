'use server';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { z } from 'zod';
import { q, newId } from '../../lib/db';
import { rateLimit } from '../../lib/rateLimit';
import { notifyLead } from '../../lib/mailer';

const Contact = z.object({
  name: z.string().trim().min(1).max(80),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().max(30).optional(),
  company: z.string().trim().max(100).optional(),
  website: z.string().trim().max(200).optional(),
  budget: z.string().trim().max(40).optional(),
  message: z.string().trim().max(3000).optional(),
});

export async function submitContact(fd: FormData) {
  const page = String(fd.get('page') || 'contact').replace(/[^a-z0-9/-]/g, '');
  const back = '/' + page;
  if (String(fd.get('company_website') || '')) redirect(`${back}?sent=1`); // honeypot: bots fill hidden fields
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const get = (k: string) => (fd.get(k) ? String(fd.get(k)) : undefined);
  const parsed = Contact.safeParse({ name: get('name'), email: get('email'), phone: get('phone'), company: get('company'), website: get('website'), budget: get('budget'), message: get('message') });
  if (!parsed.success) redirect(`${back}?e=1`);
  if (!rateLimit(`contact:${ip}`, 8, 60 * 60 * 1000)) redirect(`${back}?sent=1`);
  const d = parsed.data;
  const services = fd.getAll('services').map(String).slice(0, 10).join(', ');
  const type = String(fd.get('formType') || 'agency');
  const source = ({ agency: 'contact', proposal: 'proposal', marketplace: 'marketplace', academy: 'academy', referral: 'referral' } as Record<string, string>)[type] || 'contact';
  const message = [d.company && `${type === 'referral' ? 'Profession / company' : 'Company'}: ${d.company}`, d.budget && `Budget: ${d.budget}`, d.message].filter(Boolean).join('\n');
  await q('INSERT INTO leads (id, name, email, phone, website, source, message, service) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)', [newId('l_'), d.name, d.email, d.phone || null, d.website || null, source, message || null, services || null]);
  notifyLead({ name: d.name, email: d.email, phone: d.phone, website: d.website, source, message, service: services, page: back });
  redirect(`${back}?sent=1`);
}
