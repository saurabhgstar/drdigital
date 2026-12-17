/* eslint-disable @next/next/no-img-element */
import { Suspense } from 'react';
import Link from 'next/link';
import { requireUser, isTeam } from '../../lib/auth';
import DashNav from '../../components/DashNav';
import { logout } from '../login/actions';

export default async function DashLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  return (
    <div className="shell">
      <aside className="side">
        <span className="logo-box"><img src="/logo.png" alt="Dr. Digital Ads" style={{ height: 30, width: 'auto' }} /></span>
        <Suspense><DashNav /></Suspense>
        <div style={{ marginTop: 'auto', borderTop: '1px solid var(--line-dark)', paddingTop: 14, fontSize: 13, color: '#b6bfdc' }}>
          Signed in as<br /><b style={{ color: '#fff' }}>{user.name}</b>
          {isTeam(user) && <><br /><Link href="/admin" style={{ color: '#fff' }}>← Back to team panel</Link></>}
        </div>
        <form action={logout}><button className="btn" style={{ background: 'transparent', color: '#b6bfdc', padding: '10px 0', fontWeight: 500 }}>Sign out</button></form>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
