/* eslint-disable @next/next/no-img-element */
import Link from 'next/link';
import { getSettings, getDraftPaths } from '../../lib/cms';
import MobileMenu from './MobileMenu';
import MegaItem from './MegaItem';
import Icon from '../../cms/Icon';

export default async function Header() {
  const { site } = await getSettings();
  const drafts = await getDraftPaths();
  const live = (u: string) => !u.startsWith('/') || !drafts.has(u.split(/[?#]/)[0].replace(/\/+$/, '') || '/');
  const az = site.analyzerButton === undefined ? { text: 'Free Website Audit', url: '/seo-analyzer' } : site.analyzerButton;
  const tel = (n: string) => 'tel:' + n.replace(/[^+\d]/g, '');
  return (
    <>
      <div className="topbar">
        <div className="container">
          <span style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 20px' }}>
            {site.phones.map((p) => <span key={p.number}>{p.label}: <a href={tel(p.number)}>{p.number}</a></span>)}
            {site.emails[0] && <a href={`mailto:${site.emails[0].email}`}>{site.emails[0].email}</a>}
          </span>
          <span style={{ display: 'flex', gap: 18, alignItems: 'center' }}><Link href="/seo-analyzer" className="top-az"><span className="new">Free</span>Website Analyzer: get your score in 60 seconds →</Link>{site.topbarText && <span className="top-text">{site.topbarText}</span>}<Link href="/login">Client login</Link></span>
        </div>
      </div>
      <header className="sitehead">
        <div className="container">
          <Link href="/" aria-label={`${site.siteName} home`}><img src={site.logo || '/logo.png'} alt={site.siteName} style={{ height: 48, width: 'auto', display: 'block' }} /></Link>
          <MobileMenu>
            {site.nav.filter((n) => live(n.url)).map((n) => {
              const cols = (n.columns || []).map((c) => ({ ...c, links: (c.links || []).filter((l) => live(l.url)) })).filter((c) => c.links.length);
              if (!cols.length) return <Link key={n.url + n.label} href={n.url} className="nav-link" style={n.highlight ? { color: 'var(--blue)', fontWeight: 700 } : undefined}>{n.label}</Link>;
              return <MegaItem key={n.url + n.label} label={n.label} url={n.url} columns={cols} />;
            })}
            {az?.text && <Link className="btn btn-az mobile-only" style={{ borderRadius: 999, marginTop: 8 }} href={az.url}><Icon name="sparkle" size={16} />{az.text}</Link>}
            {site.headerButton?.text && <Link className="btn btn-red mobile-only" style={{ borderRadius: 999, marginTop: 8, color: '#fff' }} href={site.headerButton.url}>{site.headerButton.text}</Link>}
          </MobileMenu>
          <div className="head-btns">
            {az?.text && <Link className="btn btn-az" href={az.url} title={az.text}><Icon name="sparkle" size={16} /><span className="az-full">{az.text}</span><span className="az-short">{az.text.replace(/\s*website\s*/i, ' ').trim()}</span></Link>}
            {site.headerButton?.text && <Link className="btn btn-red" style={{ borderRadius: 999 }} href={site.headerButton.url}>{site.headerButton.text}</Link>}
          </div>
        </div>
      </header>
      {az?.text && (
        <div className="mobile-bar">
          <Link href={az.url} className="btn btn-az"><Icon name="sparkle" size={16} />{az.text}</Link>
          {site.headerButton?.text && <Link href={site.headerButton.url} className="btn btn-red">{site.headerButton.text}</Link>}
        </div>
      )}
    </>
  );
}
