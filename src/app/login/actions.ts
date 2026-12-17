'use server';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { one } from '../../lib/db';
import { createSession, destroySession, verifyPassword } from '../../lib/auth';
import { rateLimit } from '../../lib/rateLimit';

export async function login(fd: FormData) {
  const ip = (await headers()).get('x-forwarded-for')?.split(',')[0].trim() || 'local';
  const email = String(fd.get('email') || '').trim().toLowerCase();
  if (!rateLimit(`login:${ip}`, 10, 15 * 60 * 1000) || !rateLimit(`login:${email}`, 10, 15 * 60 * 1000)) redirect('/login?e=limit');
  const u = await one<any>('SELECT id, role, password_hash FROM users WHERE email = $1', [email]);
  const ok = u ? await verifyPassword(String(fd.get('password') || ''), u.password_hash) : false;
  if (!u || !ok) redirect('/login?e=1');
  await createSession(u.id);
  redirect(u.role === 'client' ? '/dashboard' : '/admin');
}

export async function logout() {
  await destroySession();
  redirect('/login');
}
