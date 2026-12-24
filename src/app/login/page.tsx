/* eslint-disable @next/next/no-img-element */
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getUser } from '../../lib/auth';
import { login } from './actions';
import { publicSiteUrl } from '../../lib/siteUrl';

export const metadata: Metadata = { title: 'Client login' };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ e?: string }> }) {
  const user = await getUser();
  if (user) redirect(user.role === 'client' ? '/dashboard' : '/admin');
  const { e } = await searchParams;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', minHeight: '100vh' }}>
      <div style={{ flex: '1 1 480px', background: 'var(--ink)', color: '#fff', padding: 48, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 40 }}>
        <a href={publicSiteUrl()} className="logo-box"><img src="/logo.png" alt="Dr. Digital Ads" style={{ height: 34, width: 'auto' }} /></a>
        <div>
          <h1 style={{ fontSize: 40, lineHeight: 1.1 }}>Your growth, in one dashboard</h1>
          <p style={{ color: '#b6bfdc', fontSize: 17, lineHeight: 1.6, maxWidth: 460 }}>See every monthly report, keyword ranking and result in one place, and compare any two months side by side.</p>
        </div>
        <div style={{ color: '#8f9bc4', fontSize: 13 }}>Need help? support@drdigitalads.com · +1 302-520-2346</div>
      </div>
      <div style={{ flex: '1 1 440px', background: 'var(--bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32 }}>
        <form action={login} className="card" style={{ width: '100%', maxWidth: 420, padding: 36, display: 'grid', gap: 16 }}>
          <div>
            <h2 style={{ fontSize: 28 }}>Sign in</h2>
            <p className="muted" style={{ margin: '6px 0 0' }}>For Dr. Digital Ads clients and team members.</p>
          </div>
          {e && <p className="error-box" role="alert" style={{ margin: 0 }}>{e === 'limit' ? 'Too many attempts. Please wait 15 minutes.' : 'Email or password is incorrect.'}</p>}
          <label className="field">Email<input className="input" type="email" name="email" required autoComplete="email" /></label>
          <label className="field">Password<input className="input" type="password" name="password" required autoComplete="current-password" /></label>
          <button className="btn btn-red" type="submit" style={{ padding: 15 }}>Sign in</button>
          <p className="muted small" style={{ margin: 0, textAlign: 'center' }}>Accounts are created by your account manager.</p>
        </form>
      </div>
    </div>
  );
}
