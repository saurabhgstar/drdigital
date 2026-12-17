/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getSettings } from '../../lib/cms';

const SOCIAL_LABEL: Record<string, string> = { facebook: 'f', instagram: 'IG', youtube: 'YT', pinterest: 'P', linkedin: 'in', x: 'X', twitter: 'X', whatsapp: 'WA' };

export default async function Footer() {
  const { site } = await getSettings();
  return (
    <footer className="site">
      <div className="container" style={{ padding: '72px 24px 28px' }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40 }}>
          <div>
            <span style={{ display: 'inline-flex', background: '#fff', borderRadius: 14, padding: '10px 16px' }}><img src={site.logoFooter || site.logo || '/logo.png'} alt={site.siteName} style={{ height: 40, width: 'auto' }} /></span>
            <p style={{ lineHeight: 1.7, marginTop: 18 }}>{site.footerAbout}</p>
            <div style={{ display: 'flex', gap: 10, marginTop: 18, flexWrap: 'wrap' }}>
              {site.socials.map((s) => <a key={s.url} className="social" href={s.url} target="_blank" rel="noopener" aria-label={s.name}>{SOCIAL_LABEL[s.name.toLowerCase()] ?? s.name.slice(0, 2)}</a>)}
            </div>
          </div>
          {site.footerColumns.map((col) => (
            <div key={col.title}>
              <div style={{ color: '#fff', font: '700 16px var(--head)' }}>{col.title}</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 16 }}>
                {col.links.map((l) => <Link key={l.url + l.label} href={l.url}>{l.label}</Link>)}
              </div>
            </div>
          ))}
          <div>
            <div style={{ color: '#fff', font: '700 16px var(--head)' }}>Offices</div>
            {site.offices.map((o) => (
              <p key={o.label} style={{ lineHeight: 1.7, margin: '14px 0 0' }}><b style={{ color: '#fff' }}>{o.label}</b><br />{o.address}<br /><a href={'tel:' + o.phone.replace(/[^+\d]/g, '')} style={{ color: '#fff' }}>{o.phone}</a></p>
            ))}
          </div>
        </div>
        <div style={{ borderTop: '1px solid #1f2a5c', marginTop: 52, paddingTop: 22, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, fontSize: 13 }}>
          <span>{site.copyright.replace('{year}', String(new Date().getFullYear()))}</span>
          <span style={{ display: 'flex', gap: 20 }}><Link href="/privacy-policy">Privacy Policy</Link><a href="/sitemap.xml">Sitemap</a></span>
        </div>
      </div>
    </footer>
  );
}
