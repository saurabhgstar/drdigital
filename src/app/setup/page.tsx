import { redirect } from 'next/navigation';
import { z } from 'zod';
import { one, q, newId } from '../../lib/db';
import { createSession, hashPassword } from '../../lib/auth';

export const metadata = { title: 'First-time setup', robots: { index: false } };
export const dynamic = 'force-dynamic';

async function hasUsers() {
  return !!(await one('SELECT id FROM users LIMIT 1'));
}

/** In production the first admin can only be created with the SETUP_TOKEN set on the server. */
const tokenRequired = () => process.env.NODE_ENV === 'production' || !!process.env.SETUP_TOKEN;
function tokenOk(given: string) {
  const want = process.env.SETUP_TOKEN || '';
  if (!tokenRequired()) return true;
  if (want.length < 16 || given.length !== want.length) return false;
  let diff = 0;
  for (let i = 0; i < want.length; i++) diff |= want.charCodeAt(i) ^ given.charCodeAt(i);
  return diff === 0;
}

async function setup(fd: FormData) {
  'use server';
  if (await hasUsers()) redirect('/login');
  if (!tokenOk(String(fd.get('token') || '').trim())) redirect('/setup?e=token');
  const data = z.object({
    name: z.string().trim().min(1).max(80),
    email: z.string().trim().toLowerCase().email().max(120),
    password: z.string().min(10).max(100),
  }).safeParse({ name: fd.get('name'), email: fd.get('email'), password: fd.get('password') });
  if (!data.success) redirect('/setup?e=1');
  const id = newId('u_');
  await q('INSERT INTO users (id, email, name, password_hash, role) VALUES ($1,$2,$3,$4,$5)', [id, data.data.email, data.data.name, await hashPassword(data.data.password), 'admin']);
  await createSession(id);
  redirect('/admin');
}

/** Creates the first admin account. Disabled automatically once any user exists. */
export default async function Setup({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  if (await hasUsers()) redirect('/login');
  const { e } = await searchParams;
  const needToken = tokenRequired();
  const tokenSet = (process.env.SETUP_TOKEN || '').length >= 16;
  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <form action={setup} className="card" style={{ width: '100%', maxWidth: 440, padding: 34, display: 'grid', gap: 14 }}>
        <h1 style={{ fontSize: 26 }}>Create the admin account</h1>
        <p className="muted" style={{ margin: 0 }}>This page works only once, before any account exists.</p>
        {needToken && !tokenSet && <p className="error-box" style={{ margin: 0 }}>Setup is locked. Add a SETUP_TOKEN environment variable (16+ characters) on the server, then reload this page.</p>}
        {e === 'token' && <p className="error-box" style={{ margin: 0 }}>The setup code is not correct.</p>}
        {e && e !== 'token' && <p className="error-box" style={{ margin: 0 }}>Enter a name, a valid email and a password of at least 10 characters.</p>}
        {needToken && <label className="field">Setup code (the SETUP_TOKEN value from your hosting panel)<input className="input" name="token" required autoComplete="off" /></label>}
        <label className="field">Name<input className="input" name="name" required /></label>
        <label className="field">Email<input className="input" type="email" name="email" required /></label>
        <label className="field">Password (10+ characters)<input className="input" type="password" name="password" required minLength={10} autoComplete="new-password" /></label>
        <button className="btn btn-red" type="submit">Create admin</button>
      </form>
    </div>
  );
}
