/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { requireUser } from '../../lib/auth';
import { logout } from '../login/actions';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser(['admin', 'staff']);
  return (
    <div className="shell">
      <aside className="side">
        <span className="logo-box"><img src="/logo.png" alt="Dr. Digital Ads" style={{ height: 30, width: 'auto' }} /></span>
        <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#ff7a7d', margin: '4px 0 4px 14px' }}>Team panel</div>
        <a className="nav" href="/" target="_blank" rel="noreferrer">View website ↗</a>
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#8f9bc4', margin: '6px 0 2px 14px' }}>Website</div>
        <Link className="nav" href="/admin/site">Pages</Link>
        <Link className="nav" href="/admin/site/blog">Blog posts</Link>
        <Link className="nav" href="/admin/site/media">Media library</Link>
        <Link className="nav" href="/admin/site/settings">Logo, contact &amp; menus</Link>
        <Link className="nav" href="/admin/site/seo">SEO settings</Link>
        <Link className="nav" href="/admin/site/redirects">Redirects</Link>
        {user.role === 'admin' && <Link className="nav" href="/admin/site/code">Header &amp; footer code</Link>}
        <div style={{ fontSize: 11, fontWeight: 700, letterSpacing: '.08em', textTransform: 'uppercase', color: '#8f9bc4', margin: '12px 0 2px 14px' }}>Clients &amp; sales</div>
        <Link className="nav" href="/admin">Clients &amp; reports</Link>
        <Link className="nav" href="/admin/upload">Upload report</Link>
        <Link className="nav" href="/admin/leads">Leads</Link>
        <Link className="nav" href="/seo-analyzer">SEO Analyzer</Link>
        {user.role === 'admin' && <Link className="nav" href="/admin/team">Team members</Link>}
        <div style={{ marginTop: 'auto', fontSize: 13, color: '#b6bfdc' }}>Signed in as<br /><b style={{ color: '#fff' }}>{user.name}</b> · {user.role === 'admin' ? 'Admin' : 'Staff'}</div>
        <form action={logout}><button className="btn" style={{ background: 'transparent', color: '#b6bfdc', padding: '10px 0', fontWeight: 500 }}>Sign out</button></form>
      </aside>
      <main className="main">{children}</main>
    </div>
  );
}
