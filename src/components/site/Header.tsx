/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getSettings } from '../../lib/cms';
import MobileMenu from './MobileMenu';

export default async function Header() {
  const { site } = await getSettings();
  const tel = (n: string) => 'tel:' + n.replace(/[^+\d]/g, '');
  return (
    <>
      <div className="topbar">
        <div className="container">
          <span style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 20px' }}>
            {site.phones.map((p) => <span key={p.number}>{p.label}: <a href={tel(p.number)}>{p.number}</a></span>)}
            {site.emails[0] && <a href={`mailto:${site.emails[0].email}`}>{site.emails[0].email}</a>}
          </span>
          <span style={{ display: 'flex', gap: 18 }}>{site.topbarText && <span>{site.topbarText}</span>}<Link href="/login">Client login</Link></span>
        </div>
      </div>
      <header className="sitehead">
        <div className="container">
          <Link href="/" aria-label={`${site.siteName} home`}><img src={site.logo || '/logo.png'} alt={site.siteName} style={{ height: 48, width: 'auto', display: 'block' }} /></Link>
          <MobileMenu>
            {site.nav.map((n) => (
              <Link key={n.url + n.label} href={n.url} style={n.highlight ? { color: 'var(--blue)', fontWeight: 700 } : undefined}>{n.label}</Link>
            ))}
            {site.headerButton?.text && <Link className="btn btn-red mobile-only" style={{ borderRadius: 999, marginTop: 8, color: '#fff' }} href={site.headerButton.url}>{site.headerButton.text}</Link>}
          </MobileMenu>
          {site.headerButton?.text && <Link className="btn btn-red" style={{ borderRadius: 999 }} href={site.headerButton.url}>{site.headerButton.text}</Link>}
        </div>
      </header>
    </>
  );
}
