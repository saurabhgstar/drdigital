/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getSettings, getDraftPaths } from '../../lib/cms';

const SOCIAL_LABEL: Record<string, string> = { facebook: 'f', instagram: 'IG', youtube: 'YT', pinterest: 'P', linkedin: 'in', x: 'X', twitter: 'X', whatsapp: 'WA' };

/** Copyright line with the parent company name turned into a link. */
function copyright(text: string, parent?: { name: string; url: string }) {
  if (!parent?.name || !parent.url || !text.includes(parent.name)) return text;
  const [before, ...rest] = text.split(parent.name);
  return <>{before}<a href={parent.url} target="_blank" rel="noopener" style={{ color: '#fff', fontWeight: 600 }}>{parent.name}</a>{rest.join(parent.name)}</>;
}

function WhatsAppIcon({ size = 26 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden="true" fill="currentColor">
      <path d="M16.04 3C8.86 3 3.03 8.82 3.03 16c0 2.3.6 4.53 1.74 6.5L3 29l6.68-1.74A12.94 12.94 0 0 0 16.04 29C23.2 29 29 23.18 29 16S23.2 3 16.04 3Zm0 23.68c-2.02 0-4-.54-5.72-1.57l-.41-.24-3.96 1.04 1.06-3.86-.27-.4A10.6 10.6 0 0 1 5.37 16c0-5.89 4.79-10.67 10.68-10.67 5.88 0 10.62 4.78 10.62 10.67 0 5.88-4.75 10.68-10.63 10.68Zm5.85-8c-.32-.16-1.9-.94-2.2-1.04-.29-.11-.5-.16-.72.16-.21.32-.82 1.04-1.01 1.25-.18.21-.37.24-.69.08-.32-.16-1.36-.5-2.58-1.6a9.7 9.7 0 0 1-1.79-2.22c-.18-.32-.02-.5.14-.65.14-.15.32-.37.48-.56.16-.19.21-.32.32-.53.1-.22.05-.4-.03-.56-.08-.16-.71-1.72-.98-2.36-.26-.62-.52-.53-.71-.54h-.61c-.21 0-.56.08-.85.4-.29.32-1.12 1.09-1.12 2.66 0 1.57 1.14 3.09 1.3 3.3.16.21 2.25 3.43 5.45 4.81.76.33 1.36.53 1.82.67.77.24 1.46.21 2.01.13.61-.09 1.9-.78 2.17-1.53.27-.75.27-1.4.19-1.53-.08-.13-.29-.21-.61-.37Z" />
    </svg>
  );
}

export default async function Footer() {
  const { site } = await getSettings();
  const drafts = await getDraftPaths();
  const live = (u: string) => !u.startsWith('/') || !drafts.has(u.split(/[?#]/)[0].replace(/\/+$/, '') || '/');
  const waNum = (site.whatsapp?.number || '').replace(/\D/g, '');
  const wa = waNum ? `https://wa.me/${waNum}${site.whatsapp?.message ? '?text=' + encodeURIComponent(site.whatsapp.message) : ''}` : '';
  const bottom = site.footerBottomLinks?.length ? site.footerBottomLinks : [{ label: 'Privacy Policy', url: '/privacy-policy' }, { label: 'Sitemap', url: '/sitemap.xml' }];
  return (
    <footer className="site">
      <div className="container" style={{ padding: '72px 24px 28px' }}>
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 36 }}>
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
                {col.links.filter((l) => live(l.url)).map((l) => <Link key={l.url + l.label} href={l.url}>{l.label}</Link>)}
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
          <span>{copyright(site.copyright.replace('{year}', String(new Date().getFullYear())), site.parentCompany)}</span>
          <span style={{ display: 'flex', gap: 20, flexWrap: 'wrap' }}>{bottom.filter((l) => live(l.url)).map((l) => <a key={l.url} href={l.url}>{l.label}</a>)}</span>
        </div>
      </div>
      {wa && (
        <a className="wa-float" href={wa} target="_blank" rel="noopener" aria-label={site.whatsapp?.label || 'Chat on WhatsApp'}>
          <WhatsAppIcon />
          <span>{site.whatsapp?.label || 'Chat on WhatsApp'}</span>
        </a>
      )}
    </footer>
  );
}
