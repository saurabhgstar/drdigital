/* eslint-disable @next/next/no-img-element */
import { useId } from 'react';
import Link from 'next/link';
import Icon from '../../cms/Icon';
import GrowthArt from './HeroArt';
import type { Section } from '../../cms/schema';
import { getSettings, listPosts, listServices, getDraftPaths } from '../../lib/cms';
import { renderMarkdown, readingTime } from '../../lib/markdown';
import { submitContact } from '../../app/(site)/actions';

type Ctx = { slug: string; title: string; sent?: boolean; error?: string; crumbs?: { label: string; url: string }[] };
const bgc = (bg?: string) => `bg-${bg || 'white'}`;
const has = (v: any) => v !== undefined && v !== null && String(v).trim() !== '';
const list = (v: any): any[] => (Array.isArray(v) ? v : []);
const initials = (s: string) => (s || '').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase();
/** Pages that are not about buying marketing services (no sales promises there). */
const NON_SALES = (slug: string) => /^(academy|careers|royalty-program|privacy-policy|terms|cookie-policy|disclaimer)(\/|$)/.test(slug || '');
const isExt = (u: string) => /^(https?:|tel:|mailto:)/.test(u);
function A({ href, className, style, children, ...rest }: { href: string; className?: string; style?: React.CSSProperties; children: React.ReactNode; [data: `data-${string}`]: string | undefined }) {
  return isExt(href) ? <a href={href} className={className} style={style} {...rest}>{children}</a> : <Link href={href || '#'} className={className} style={style} {...rest}>{children}</Link>;
}

const KW: [RegExp, string][] = [
  [/keyword|search|seo|rank|serp/i, 'search'], [/ai |ai-|assistant|chatgpt|generative|answer/i, 'sparkle'], [/link|backlink|citation|mention/i, 'link'],
  [/report|analytic|dashboard|ga4|tracking|measure|insight/i, 'chart'], [/content|copy|blog|writ|article|caption/i, 'pen'], [/ads?\b|ppc|bid|budget|campaign|spend|shopping/i, 'dollar'],
  [/speed|fast|vitals|performance/i, 'bolt'], [/mobile|app/i, 'mobile'], [/social|audience|communit|influenc|follow/i, 'users'], [/email|newsletter|sms/i, 'mail'],
  [/whatsapp|chat|message|respon/i, 'chat'], [/review|rating|reputation/i, 'star'], [/local|map|location|google business|gbp/i, 'map'], [/store|product|cart|catalog|listing|feed|order/i, 'cart'],
  [/design|website|page|landing|ux|layout/i, 'monitor'], [/audit|review your|check|health|technical|crawl/i, 'eye'], [/grow|scale|conversion|cro|lead/i, 'trend'],
  [/secur|trust|brand|protect|schema/i, 'shield'], [/call|phone/i, 'phone'], [/time|schedul|calendar|month/i, 'clock'],
];
const autoIcon = (icon: string, title: string, i: number) => {
  if (has(icon) && icon !== 'check') return icon;
  for (const [re, name] of KW) if (re.test(title || '')) return name;
  return ['sparkle', 'trend', 'shield', 'chart', 'bolt', 'star'][i % 6];
};

function Head({ d, center, dark }: { d: any; center?: boolean; dark?: boolean }) {
  if (!has(d.eyebrow) && !has(d.heading) && !has(d.text)) return null;
  return (
    <div style={{ maxWidth: center ? 760 : 720, margin: center ? '0 auto 44px' : '0 0 44px', textAlign: center ? 'center' : undefined }}>
      {has(d.eyebrow) && <div className="eyebrow">{d.eyebrow}</div>}
      {has(d.heading) && <h2 className="h2">{d.heading}</h2>}
      {has(d.text) && <p className="lead" style={dark ? { color: '#b6bfdc' } : undefined}>{d.text}</p>}
    </div>
  );
}

async function Hero({ d, ctx }: { d: any; ctx: Ctx }) {
  const stats = list(d.cardStats), badges = list(d.badges), bullets = list(d.bullets);
  const art = !has(d.image) && d.visual === 'growth';
  const side = has(d.image) || art || bullets.length || has(d.cardValue);
  const bulletCard = (floating: boolean) => (
    <div className={floating ? 'hero-float' : 'hero-list'}>
      <b style={{ font: '700 18px var(--head)' }}>{d.cardTitle || 'What you get'}</b>
      {bullets.map((b, i) => <div key={i} className="check"><i style={{ background: 'var(--red)' }}><Icon name="check" size={12} stroke={3} /></i><span>{b.text}</span></div>)}
    </div>
  );
  return (
    <section className={`sec hero ${bgc(d.bg)}`} style={{ paddingTop: 64 }}>
      <div className="hero-deco" aria-hidden="true"><span className="b1" /><span className="b2" /><span className="dots" /></div>
      <div className="container split" style={{ position: 'relative' }}>
        <div style={{ flex: '1 1 520px', textAlign: side ? undefined : 'center', maxWidth: side ? undefined : 860, margin: side ? undefined : '0 auto' }}>
          {d.breadcrumb && <nav aria-label="Breadcrumb" className="crumbs"><Link href="/">Home</Link>{(ctx.crumbs || []).map((c) => <span key={c.url}><i>/</i><Link href={c.url}>{c.label}</Link></span>)}<i>/</i><b aria-current="page">{ctx.title}</b></nav>}
          {has(d.eyebrow) && <span className="hero-pill"><span className="dot" />{d.eyebrow}</span>}
          <h1 className="h1">{d.heading}{has(d.highlight) && <> <span className="grad-text">{d.highlight}</span></>}</h1>
          {has(d.text) && <p className="lead" style={{ fontSize: 19, maxWidth: 600, marginInline: side ? undefined : 'auto' }}>{d.text}</p>}
          {(has(d.primaryText) || has(d.secondaryText)) && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, marginTop: 34, justifyContent: side ? undefined : 'center' }}>
              {has(d.primaryText) && <A href={d.primaryLink || '/contact'} className="btn btn-red btn-lg btn-glow">{d.primaryText}</A>}
              {has(d.secondaryText) && <A href={d.secondaryLink || '#'} className="btn btn-outline btn-lg">{d.secondaryText}</A>}
            </div>
          )}
          {d.breadcrumb && !NON_SALES(ctx.slug) && (
            <div className="trust-row" style={{ justifyContent: side ? undefined : 'center' }}>
              <span><Icon name="clock" size={16} />Free analysis in 24 hours</span>
              <span><Icon name="chart" size={16} />Transparent reporting</span>
              <span><Icon name="users" size={16} />Dedicated account manager</span>
            </div>
          )}
          {badges.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 28, marginTop: 40, paddingTop: 26, borderTop: '1px solid #dde2ee' }}>
              {badges.map((b, i) => <div key={i}><div style={{ color: '#b07800', letterSpacing: 2 }} aria-hidden="true">★★★★★</div><div className="small muted" style={{ marginTop: 4 }}><b style={{ color: 'var(--ink)' }}>{b.value}</b> {b.label}</div></div>)}
            </div>
          )}
        </div>
        {side && (
          <div style={{ flex: '1 1 440px' }}>
            {has(d.image) ? (
              <div className="hero-visual">
                {/\/case-studies\//.test(d.image)
                  ? <Browser src={d.image} alt={`${ctx.title} website screenshot`} eager />
                  : <img src={d.image} alt="" className={/\.svg($|\?)/.test(d.image) ? 'art' : 'photo'} />}
                {bullets.length > 0 && bulletCard(true)}
              </div>
            ) : art ? <GrowthArt /> : bullets.length ? bulletCard(false) : (
              <div style={{ background: 'var(--ink)', color: '#fff', borderRadius: 24, padding: 28, boxShadow: '0 30px 60px rgba(18,27,69,.25)' }}>
                <div className="small" style={{ color: '#9aa5c9' }}>{d.cardTitle}</div>
                <div style={{ font: '800 44px var(--head)', marginTop: 6 }}>{d.cardValue}</div>
                <svg viewBox="0 0 400 150" style={{ width: '100%', height: 'auto', marginTop: 16, display: 'block' }} aria-hidden="true">
                  <path d="M0 140 L50 134 L100 128 L150 118 L200 108 L250 88 L300 70 L350 44 L400 16 L400 150 L0 150 Z" fill="#3952a5" opacity=".35" />
                  <path d="M0 140 L50 134 L100 128 L150 118 L200 108 L250 88 L300 70 L350 44 L400 16" fill="none" stroke="#7c95e8" strokeWidth="3" />
                </svg>
                {stats.length > 0 && <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.min(stats.length, 3)}, minmax(0,1fr))`, gap: 12, marginTop: 18 }}>
                  {stats.map((s, i) => <div key={i} style={{ background: 'var(--ink-2)', borderRadius: 14, padding: 14 }}><div className="small" style={{ color: '#9aa5c9' }}>{s.label}</div><div style={{ font: '700 22px var(--head)', marginTop: 4 }}>{s.value}</div></div>)}
                </div>}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}

/** Endless logo slider. The list is drawn twice and slid by half its width, so the loop has no visible jump. */
function Marquee({ items, variant, label }: { items: { name?: string; image?: string; title?: string }[]; variant: 'clients' | 'partners'; label: string }) {
  const logos = items.filter((l) => has(l.image));
  const secs = Math.max(18, logos.length * (variant === 'partners' ? 4 : 3));
  const set = (hidden: boolean) => logos.map((l, i) => (
    <li key={(hidden ? 'b' : 'a') + i} className="mq-item" aria-hidden={hidden || undefined}>
      <img src={l.image} alt={hidden ? '' : (l.name || l.title || (l as any).alt || '')} loading="lazy" decoding="async" />
    </li>
  ));
  return (
    <div className={`mq mq-${variant}`} style={{ ['--mq-dur' as any]: `${secs}s` }} role="region" aria-label={label}>
      <ul className="mq-track">{set(false)}{set(true)}</ul>
    </div>
  );
}

function Logos({ d }: { d: any }) {
  const items = list(d.items);
  const withImages = items.filter((l) => has(l.image)).length;
  return (
    <section className="sec tight bg-white" style={{ borderBottom: '1px solid #eef0f6', padding: '40px 0 44px' }}>
      <div className="container">
        {has(d.title) && <p className="small muted" style={{ textAlign: 'center', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', margin: '0 0 22px' }}>{d.title}</p>}
      </div>
      {withImages >= 4 ? <Marquee items={items} variant="clients" label={d.title || 'Client logos'} /> : (
        <div className="container"><div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', gap: '18px 48px', font: '800 20px var(--head)', color: '#8a92ae' }}>
          {items.map((l, i) => has(l.image) ? <img key={i} src={l.image} alt={l.name || ''} style={{ height: 40, width: 'auto' }} /> : <span key={i}>{l.name}</span>)}
        </div></div>
      )}
    </section>
  );
}

function Badges({ d }: { d: any }) {
  const items = list(d.items);
  const imagesOnly = items.length > 0 && items.every((b) => has(b.image));
  if (imagesOnly && items.length >= 4) {
    return (
      <section className="bg-white" style={{ padding: '44px 0 20px' }}>
        {has(d.title) && <div className="container"><p className="small muted" style={{ textAlign: 'center', fontWeight: 700, letterSpacing: '.12em', textTransform: 'uppercase', margin: '0 0 20px' }}>{d.title}</p></div>}
        <Marquee items={items} variant="partners" label={d.title || 'Partners and platforms'} />
      </section>
    );
  }
  return (
    <section className="bg-white" style={{ padding: '48px 0 16px' }}>
      <div className="container cards">
        {items.map((b, i) => (
          <div key={i} className="scard" style={{ display: 'flex', gap: 16, alignItems: 'center', padding: 20 }}>
            {has(b.image) ? <img src={b.image} alt={b.title || ''} style={{ width: 120, height: 56, objectFit: 'contain', flex: 'none' }} /> : <span className="icon-box" style={{ width: 64, height: 64, flex: 'none' }}><Icon name="shield" size={28} /></span>}
            <div><b style={{ font: '700 17px var(--head)' }}>{b.title}</b><div className="small muted" style={{ marginTop: 4 }}>{b.subtitle}</div></div>
          </div>
        ))}
      </div>
    </section>
  );
}

function FeatureSplit({ d }: { d: any }) {
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container split">
        <div style={{ flex: '1 1 380px' }}>
          {has(d.eyebrow) && <span className="pill" style={{ background: '#fff', color: 'var(--red)', border: '1px solid #e1e5f0', padding: '7px 14px' }}>{d.eyebrow}</span>}
          <h2 className="h2" style={{ marginTop: 16 }}>{d.heading}</h2>
          {has(d.text) && <p className="lead">{d.text}</p>}
          {has(d.buttonText) && <A href={d.buttonLink || '#'} className="btn btn-dark btn-lg" style={{ marginTop: 26 }}>{d.buttonText}</A>}
        </div>
        <div className="cards" style={{ flex: '1.2 1 460px', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 14 }}>
          {list(d.items).map((c, i) => <div key={i} className="scard" style={{ padding: 22 }}><span className="icon-box" style={{ width: 40, height: 40 }}><Icon name={d.icon} size={20} /></span><h3 style={{ fontSize: 18 }}>{c.title}</h3><p style={{ fontSize: 14 }}>{c.text}</p></div>)}
        </div>
      </div>
    </section>
  );
}

async function ServicesGrid({ d }: { d: any }) {
  const all = await listServices();
  const featured = all.filter((s) => s.card.featured);
  const services = d.show === 'all' || featured.length === 0 ? all : featured;
  const large = d.style === 'large';
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container">
        {(has(d.heading) || has(d.text)) && (
          <div className="sec-head"><div style={{ maxWidth: 640 }}>{has(d.eyebrow) && <div className="eyebrow">{d.eyebrow}</div>}{has(d.heading) && <h2 className="h2">{d.heading}</h2>}</div>{has(d.text) && <p className="lead" style={{ margin: 0 }}>{d.text}</p>}</div>
        )}
        <div className={`cards ${large ? 'c3' : ''}`}>
          {services.map((s) => (
            <Link key={s.id} href={`/${s.slug}`} className="scard soft card-link" style={large ? { padding: 32, background: '#fff' } : undefined}>
              <span className="icon-box" style={large ? { width: 56, height: 56 } : { background: '#fff', border: '1px solid #e1e5f0' }}><Icon name={s.card.icon} size={large ? 26 : 22} /></span>
              <h3 style={{ fontSize: large ? 24 : 20, marginTop: 4 }}>{s.card.title || s.title}</h3>
              <p style={{ margin: 0 }}>{s.card.text}</p>
              {list(s.card.tags).length > 0 && (large
                ? <span style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>{list(s.card.tags).map((t) => <span key={t} className="pill" style={{ background: 'var(--bg)', color: 'var(--muted)', fontWeight: 500, border: '1px solid var(--line)' }}>{t}</span>)}</span>
                : <span className="small muted">{list(s.card.tags).join(' · ')}</span>)}
              <span style={{ fontWeight: 700, fontSize: 15, color: large ? 'var(--red)' : 'var(--blue)', marginTop: 'auto' }}>{large ? 'Learn more →' : 'Explore →'}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Steps({ d }: { d: any }) {
  const items = list(d.items);
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container">
        <Head d={d} center dark={d.bg === 'dark'} />
        <ol className="timeline" style={{ ['--n' as any]: items.length }}>
          {items.map((s, i) => <li key={i}><span className="t-num">{String(i + 1).padStart(2, '0')}</span><h3>{s.title}</h3><p>{s.text}</p></li>)}
        </ol>
      </div>
    </section>
  );
}

async function Links({ d }: { d: any }) {
  const drafts = await getDraftPaths();
  const items = list(d.items).filter((c) => has(c.title) && (!String(c.url || '').startsWith('/') || !drafts.has(String(c.url).replace(/\/+$/, '') || '/')));
  if (!items.length) return null;
  const cols = d.columns === '2' ? 'c2' : d.columns === '4' ? '' : 'c3';
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container">
        {(has(d.heading) || has(d.text)) && (
          <div className="sec-head"><div style={{ maxWidth: 680 }}>{has(d.eyebrow) && <div className="eyebrow">{d.eyebrow}</div>}{has(d.heading) && <h2 className="h2">{d.heading}</h2>}</div>{has(d.text) && <p className="lead" style={{ margin: 0 }}>{d.text}</p>}</div>
        )}
        <div className={`cards ${cols}`}>
          {items.map((c, i) => (
            <Link key={i} href={c.url || '#'} className={`scard card-link lcard ${d.bg === 'white' ? 'soft' : ''}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <span className="icon-box grad"><Icon name={autoIcon(c.icon, c.title, i)} size={22} /></span>
              <h3 style={{ fontSize: 19 }}>{c.title}</h3>
              {has(c.text) && <p style={{ margin: 0 }}>{c.text}</p>}
              <span className="more">Learn more <span className="arr">→</span></span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function Cards({ d }: { d: any }) {
  const cols = d.columns === '2' ? 'c2' : d.columns === '4' ? '' : 'c3';
  const items = list(d.items);
  const twoCol = d.columns === '2' && (has(d.heading) || has(d.text));
  const grid = (
    <div className={`cards ${cols}`} style={twoCol ? { gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: 16 } : undefined}>
      {items.map((c, i) => (
        <div key={i} className={`scard fcard ${d.bg === 'white' ? 'soft' : ''}`}>
          {d.numbered ? <div className="num">{String(i + 1).padStart(2, '0')}</div> : has(c.icon) ? <span className={`icon-box ${i % 3 === 1 ? 'red' : i % 3 === 2 ? 'ink' : ''}`} style={{ width: 48, height: 48 }}><Icon name={autoIcon(c.icon, c.title, i)} size={22} /></span> : null}
          <h3>{c.title}</h3>
          {has(c.text) && <p>{c.text}</p>}
        </div>
      ))}
    </div>
  );
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container">
        {twoCol ? (
          <div className="split" style={{ alignItems: 'flex-start' }}>
            <div style={{ flex: '1 1 380px' }}>{has(d.eyebrow) && <div className="eyebrow">{d.eyebrow}</div>}<h2 className="h2">{d.heading}</h2>{has(d.text) && <p className="lead">{d.text}</p>}<Link href="/contact" className="btn btn-dark btn-lg" style={{ marginTop: 26 }}>Talk to a strategist</Link></div>
            <div style={{ flex: '1.3 1 520px' }}>{grid}</div>
          </div>
        ) : <><Head d={d} center={!has(d.eyebrow)} />{grid}</>}
      </div>
    </section>
  );
}

function Cases({ d }: { d: any }) {
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container">
        <Head d={d} center />
        <div className="cards c2" style={{ gap: 24 }}>
          {list(d.items).map((c, i) => (
            <div key={i} className="scard" style={{ padding: 0, overflow: 'hidden' }}>
              {has(c.image) && <img src={c.image} alt={c.name} style={{ width: '100%', aspectRatio: '16/9', objectFit: 'cover', display: 'block' }} />}
              <div style={{ padding: 32 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}><b style={{ font: '800 24px var(--head)' }}>{c.name}</b>{has(c.tag) && <span className="pill info">{c.tag}</span>}</div>
                <div className="grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 14, marginTop: 20 }}>
                  {[[c.s1, c.l1], [c.s2, c.l2]].filter(([v]) => has(v)).map(([v, l], k) => <div key={k} style={{ background: 'var(--bg)', borderRadius: 16, padding: 20 }}><div className="big-num">{v}</div><div className="muted small">{l}</div></div>)}
                </div>
                {has(c.link) && <A href={c.link} style={{ display: 'inline-block', marginTop: 18, fontWeight: 700, color: 'var(--ink)' }}>Read the case study →</A>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/** Website screenshot inside a simple browser frame. */
function Browser({ src, alt, domain, eager }: { src: string; alt: string; domain?: string; eager?: boolean }) {
  return (
    <div className="browser">
      <div className="browser-bar" aria-hidden="true"><i /><i /><i />{has(domain) && <span>{domain}</span>}</div>
      <img src={src} alt={alt} loading={eager ? undefined : 'lazy'} />
    </div>
  );
}

function CaseGrid({ d }: { d: any }) {
  const items = list(d.items);
  const uid = 'cg' + useId().replace(/[^a-zA-Z0-9]/g, '');
  const cats = d.filters ? Array.from(new Set(items.map((c) => String(c.category || '').trim()).filter(Boolean))) : [];
  // Category filter with no JavaScript: hidden radio buttons, and CSS that hides cards of other categories.
  const ids = cats.map((_, i) => `#${uid}-${i + 1}`);
  const filterCss = cats.map((c, i) => `${ids[i]}:checked~.case-grid>[data-cat]:not([data-cat="${c.replace(/"/g, '')}"]){display:none}${ids[i]}:checked~.case-grid>.wide{grid-column:auto;flex-direction:column}`).join('')
    + [`#${uid}-0`, ...ids].map((id) => `${id}:checked~.case-tabs label[for="${id.slice(1)}"]`).join(',') + '{background:var(--ink);color:#fff;border-color:var(--ink)}';
  const card = (c: any, i: number, wide: boolean) => {
    const services = String(c.services || '').split(',').map((s: string) => s.trim()).filter(Boolean);
    const body = (
      <>
        <div className="case-shot">{has(c.image) ? <Browser src={c.image} alt={`${c.name} website`} domain={c.domain} /> : <div className="ph" style={{ aspectRatio: '16/9' }}>{initials(c.name)}</div>}</div>
        <div className="case-body">
          {has(c.industry) && <div className="case-ind">{c.industry}</div>}
          <h3>{c.name}</h3>
          {has(c.summary) && <p>{c.summary}</p>}
          {services.length > 0 && <div className="case-tags">{services.map((s: string) => <span key={s}>{s}</span>)}</div>}
          {has(c.link) && <span className="case-more">Read the case study <span aria-hidden="true">→</span></span>}
        </div>
      </>
    );
    const cls = `case-card${wide ? ' wide' : ''}`;
    const cat = String(c.category || '').trim() || undefined;
    return has(c.link) ? <A key={i} href={c.link} className={cls} data-cat={cat}>{body}</A> : <div key={i} className={cls} data-cat={cat}>{body}</div>;
  };
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container">
        {has(d.buttonText)
          ? <div className="sec-head"><div>{has(d.eyebrow) && <div className="eyebrow">{d.eyebrow}</div>}{has(d.heading) && <h2 className="h2">{d.heading}</h2>}{has(d.text) && <p className="lead">{d.text}</p>}</div><A href={d.buttonLink || '#'} style={{ fontWeight: 700 }}>{d.buttonText}</A></div>
          : <Head d={d} center />}
        {cats.length > 1 && (
          <>
            <style>{filterCss}</style>
            <input type="radio" name={uid} id={`${uid}-0`} className="case-radio" defaultChecked aria-label="All projects" />
            {cats.map((c, i) => <input key={c} type="radio" name={uid} id={`${uid}-${i + 1}`} className="case-radio" aria-label={c} />)}
            <div className="case-tabs" role="group" aria-label="Filter by industry">
              <label htmlFor={`${uid}-0`}>All <span>{items.length}</span></label>
              {cats.map((c, i) => <label key={c} htmlFor={`${uid}-${i + 1}`}>{c} <span>{items.filter((x) => String(x.category || '').trim() === c).length}</span></label>)}
            </div>
          </>
        )}
        <div className="case-grid">
          {items.map((c, i) => card(c, i, !!d.featured && i === 0 && items.length > 1))}
        </div>
      </div>
    </section>
  );
}

function CaseOverview({ d }: { d: any }) {
  const services = list(d.services), results = list(d.results).filter((r) => has(r.value));
  const host = String(d.website || '').replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
  const facts: [string, any][] = [['Client', d.client], ['Industry', d.industry], ['Location', d.location], ['Platform', d.platform]];
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container case-ov">
        <aside className="case-facts">
          {facts.filter(([, v]) => has(v)).map(([k, v]) => <div key={k}><span>{k}</span><b>{v}</b></div>)}
          {has(d.website) && <div><span>Website</span><a href={d.website} target="_blank" rel="noopener noreferrer nofollow">{host} ↗</a></div>}
          {services.length > 0 && (
            <div><span>Services delivered</span>
              <div className="case-tags">{services.map((s, i) => has(s.link) ? <A key={i} href={s.link}>{s.name}</A> : <span key={i}>{s.name}</span>)}</div>
            </div>
          )}
        </aside>
        <div className="case-story">
          {has(d.about) && <><h2 className="h3">{d.aboutHeading || 'About the client'}</h2><p>{d.about}</p></>}
          {has(d.brief) && <><h2 className="h3">{d.briefHeading || 'The brief'}</h2><p>{d.brief}</p></>}
          {results.length > 0 && (
            <>
              {has(d.resultsHeading) && <h2 className="h3">{d.resultsHeading}</h2>}
              <div className="case-results">{results.map((r, i) => <div key={i}><div className="big-num">{r.value}</div><div className="muted small">{r.label}</div></div>)}</div>
              {has(d.resultsNote) && <p className="case-note">{d.resultsNote}</p>}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

function Stats({ d }: { d: any }) {
  return (
    <section className={`sec tight ${bgc(d.bg)}`}>
      <div className="container cards" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 32 }}>
        {list(d.items).map((s, i) => <div key={i}><div className="big-num" style={{ fontSize: 50 }}>{s.value}</div><div className="muted" style={{ fontSize: 15, marginTop: 4 }}>{s.label}</div></div>)}
      </div>
    </section>
  );
}

function Gallery({ d }: { d: any }) {
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container">
        <div className="sec-head"><div>{has(d.eyebrow) && <div className="eyebrow">{d.eyebrow}</div>}{has(d.heading) && <h2 className="h2">{d.heading}</h2>}{has(d.text) && <p className="lead">{d.text}</p>}</div>{has(d.buttonText) && <A href={d.buttonLink || '#'} style={{ fontWeight: 700 }}>{d.buttonText}</A>}</div>
        <div className="cards c3" style={{ gap: 24 }}>
          {list(d.items).map((g, i) => {
            const inner = <>
              {has(g.image) ? <img src={g.image} alt={g.title || ''} loading="lazy" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block' }} /> : <div className="ph" style={{ aspectRatio: '4/3', borderRadius: 0 }}>{initials(g.title)}</div>}
              <div style={{ padding: '18px 22px' }}><b style={{ font: '700 19px var(--head)' }}>{g.title}</b><div className="small muted" style={{ marginTop: 4 }}>{g.tag}</div></div>
            </>;
            return has(g.link) ? <A key={i} href={g.link} className="scard card-link" style={{ padding: 0, overflow: 'hidden', gap: 0 }}>{inner}</A> : <div key={i} className="scard" style={{ padding: 0, overflow: 'hidden' }}>{inner}</div>;
          })}
        </div>
      </div>
    </section>
  );
}

function youtubeId(u: string) {
  const m = (u || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/);
  return m?.[1];
}

function Split({ d }: { d: any }) {
  const vid = youtubeId(d.videoUrl);
  const media = vid ? (
    <div style={{ position: 'relative', aspectRatio: '16/10', borderRadius: 24, overflow: 'hidden' }}><iframe src={`https://www.youtube-nocookie.com/embed/${vid}`} title={d.heading || 'Video'} allow="accelerometer; encrypted-media; picture-in-picture" allowFullScreen loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', border: 0 }} /></div>
  ) : has(d.image) ? <div className={/\.svg($|\?)/.test(d.image) ? 'split-art' : 'split-photo'}><img src={d.image} alt={d.heading || ''} loading="lazy" /></div> : null;
  const text = (
    <div>
      {has(d.eyebrow) && <div className="eyebrow">{d.eyebrow}</div>}
      {d.asH1 ? <h1 className="h1">{d.heading}</h1> : <h2 className="h2">{d.heading}</h2>}
      {has(d.text) && <p className="lead" style={{ whiteSpace: 'pre-line' }}>{d.text}</p>}
      <div className="checks">{list(d.bullets).map((b, i) => <div key={i} className="check"><i><Icon name="check" size={13} stroke={3} /></i><span>{b.text}</span></div>)}</div>
      {has(d.buttonText) && <A href={d.buttonLink || '#'} className="btn btn-red btn-lg" style={{ marginTop: 28 }}>{d.buttonText}</A>}
    </div>
  );
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container split" style={{ flexDirection: media && d.imageSide === 'left' ? 'row-reverse' : undefined }}>
        {text}{media}
      </div>
    </section>
  );
}

function Testimonials({ d }: { d: any }) {
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container">
        <div className="sec-head"><div>{has(d.eyebrow) && <div className="eyebrow">{d.eyebrow}</div>}<h2 className="h2">{d.heading}</h2></div>{has(d.linkText) && <A href={d.link || '#'} style={{ fontWeight: 700 }}>{d.linkText}</A>}</div>
        <div className="cards c3">
          {list(d.items).map((t, i) => (
            <figure key={i} className="scard" style={{ margin: 0, display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ color: '#b07800', letterSpacing: 2 }} aria-hidden="true">★★★★★</div>
              <blockquote style={{ margin: 0, font: '600 19px/1.45 var(--head)' }}>“{t.quote}”</blockquote>
              <figcaption style={{ marginTop: 'auto', display: 'flex', gap: 14, alignItems: 'center' }}>
                {has(t.photo) ? <img src={t.photo} alt="" style={{ width: 46, height: 46, borderRadius: '50%', objectFit: 'cover' }} /> : <span style={{ width: 46, height: 46, borderRadius: '50%', background: 'var(--ink)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>{initials(t.name)}</span>}
                <span><b style={{ display: 'block' }}>{t.name}</b><span className="small muted">{t.role}</span></span>
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}

const POST_THEME: [RegExp, string][] = [[/ai|geo/i, 'ai'], [/ppc|ads|paid/i, 'ads'], [/local/i, 'local'], [/commerce|shop/i, 'ecommerce'], [/web|design|landing/i, 'web'], [/social/i, 'social'], [/content|copy/i, 'content'], [/email/i, 'email'], [/seo/i, 'seo'], [/analytic|track/i, 'analytics']];
/** Cover for posts without an uploaded image: brand gradient with the topic illustration. */
function PostCover({ category, style }: { category?: string | null; style?: React.CSSProperties }) {
  const theme = POST_THEME.find(([re]) => re.test(category || ''))?.[1] || 'content';
  return <div className="post-cover" style={style}><img src={`/illustrations/${theme}.svg`} alt="" loading="lazy" /></div>;
}

function Faq({ d, ctx }: { d: any; ctx: Ctx }) {
  const academy = /^academy(\/|$)/.test(ctx?.slug || '');
  const helpText = academy ? 'Talk to our academy team about courses, fees and batch dates.' : NON_SALES(ctx?.slug || '') ? 'Talk to our team and we will get back to you within one business day.' : 'Talk to our team. You get a free analysis report within 24 hours.';
  const helpLink = academy ? '/academy/contact' : '/contact';
  const items = list(d.items).filter((f) => has(f.q));
  const schema = { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: items.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })) };
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container faq-wrap">
        <div className="faq-side">
          <div className="eyebrow">FAQs</div>
          {has(d.heading) && <h2 className="h2">{d.heading}</h2>}
          <div className="faq-help">
            <span className="icon-box red"><Icon name="chat" size={22} /></span>
            <b>Still have a question?</b>
            <p>{helpText}</p>
            <Link href={helpLink} className="btn btn-dark">Ask us anything →</Link>
          </div>
        </div>
        <div className="faq-list">
          {items.map((f, i) => <details key={i} className="faq" open={i === 0}><summary>{f.q}<span className="pm" aria-hidden="true" /></summary><p>{f.a}</p></details>)}
        </div>
      </div>
      {items.length > 0 && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }} />}
    </section>
  );
}

/** Highlighted free analyzer box: the visitor types a website and lands on the analyzer, which starts at once. */
export function AnalyzerPromo({ d }: { d: any }) {
  return (
    <section className={`sec tight ${bgc(d.bg)}`}>
      <div className="container">
        <div className="az-box">
          <div className="az-text">
            <span className="az-badge"><Icon name="sparkle" size={14} />{d.eyebrow || 'Free Website Analyzer'}</span>
            <h2 className="h2">{d.heading || 'How healthy is your website?'}</h2>
            <p>{d.text || 'Get your SEO, speed, mobile and AI search scores in about a minute, with a prioritized list of what to fix first. 100% free.'}</p>
            <form action="/seo-analyzer" method="get" className="az-form">
              <label className="sr-only" htmlFor={`az-${d.heading?.length || 0}`}>Your website address</label>
              <Icon name="search" size={20} />
              <input id={`az-${d.heading?.length || 0}`} name="url" placeholder="yourwebsite.com" inputMode="url" autoComplete="url" required />
              <button className="btn btn-red" type="submit">{d.buttonText || 'Analyze my website →'}</button>
            </form>
            <div className="az-points"><span>✓ 100% free</span><span>✓ 39+ real checks</span><span>✓ Results in about a minute</span><span>✓ PDF report</span></div>
          </div>
          <div className="az-score" aria-hidden="true">
            <svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="50" fill="none" stroke="rgba(255,255,255,.12)" strokeWidth="12" /><circle cx="60" cy="60" r="50" fill="none" stroke="url(#azg)" strokeWidth="12" strokeLinecap="round" strokeDasharray="250 314" transform="rotate(-90 60 60)" /><defs><linearGradient id="azg" x1="0" x2="1"><stop offset="0" stopColor="#ff6f74" /><stop offset="1" stopColor="#7ad7a0" /></linearGradient></defs></svg>
            <b>Your score</b>
            <div className="az-rows">{['SEO', 'Speed', 'Mobile', 'AI search'].map((x, i) => <span key={x}>{x}<i style={{ width: `${[78, 54, 86, 42][i]}%` }} /></span>)}</div>
          </div>
        </div>
      </div>
    </section>
  );
}

function Cta({ d }: { d: any }) {
  const dark = d.style === 'dark';
  return (
    <section className="sec bg-white" style={{ paddingTop: 24 }}>
      <div className="container">
        <div className={`cta-box ${dark ? 'dark' : 'blue'}`}>
          <span className="cta-ring r1" aria-hidden="true" /><span className="cta-ring r2" aria-hidden="true" />
          <div style={{ maxWidth: 680 }}><h2 className="h2" style={{ marginTop: 0 }}>{d.heading}</h2>{has(d.text) && <p style={{ fontSize: 17, lineHeight: 1.6, color: dark ? '#b6bfdc' : '#dce3fa', margin: '14px 0 0' }}>{d.text}</p>}</div>
          <div className="cta-btns">
            {has(d.buttonText) && <A href={d.buttonLink || '/contact'} className={`btn btn-lg ${dark ? 'btn-red' : 'btn-white'}`}>{d.buttonText}</A>}
            {(() => {
              const onAnalyzer = String(d.buttonLink || '').startsWith('/seo-analyzer');
              const text = d.secondaryText === undefined ? (onAnalyzer ? '' : 'Free website audit') : d.secondaryText;
              return has(text) ? <A href={d.secondaryLink || '/seo-analyzer'} className="btn btn-lg cta-ghost"><Icon name="sparkle" size={16} />{text}</A> : null;
            })()}
          </div>
        </div>
      </div>
    </section>
  );
}

async function Contact({ d, ctx }: { d: any; ctx: Ctx }) {
  const { site } = await getSettings();
  const services = list(d.services).filter((s) => has(s.name));
  const ref = d.formType === 'referral';
  const H = ref ? 'h2' : 'h1';
  return (
    <section className="sec bg-light" style={{ paddingTop: 72 }} id={ref ? 'apply' : undefined}>
      <div className="container split" style={{ alignItems: 'flex-start' }}>
        <div style={{ flex: '1 1 380px' }}>
          {has(d.eyebrow) && <div className="eyebrow">{d.eyebrow}</div>}
          <H className="h1" style={{ fontSize: 'clamp(34px,4.5vw,54px)' }}>{d.heading}</H>
          {has(d.text) && <p className="lead">{d.text}</p>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 28 }}>
            {site.phones.map((p) => <a key={p.number} href={'tel:' + p.number.replace(/[^+\d]/g, '')} className="scard" style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '14px 18px', textDecoration: 'none', color: 'var(--ink)' }}><span className="icon-box" style={{ width: 44, height: 44 }}><Icon name="phone" size={20} /></span><span><span className="small muted" style={{ display: 'block' }}>Call {p.label}</span><b>{p.number}</b></span></a>)}
            {site.emails.map((e) => <a key={e.email} href={'mailto:' + e.email} className="scard" style={{ display: 'flex', gap: 14, alignItems: 'center', padding: '14px 18px', textDecoration: 'none', color: 'var(--ink)' }}><span className="icon-box" style={{ width: 44, height: 44 }}><Icon name="mail" size={20} /></span><span><span className="small muted" style={{ display: 'block' }}>{e.label}</span><b>{e.email}</b></span></a>)}
          </div>
        </div>
        <div style={{ flex: '1.3 1 520px' }}>
          {ctx.sent ? (
            <div className="scard" style={{ padding: 40 }}><span className="icon-box" style={{ background: '#e3f5ea', color: 'var(--good)' }}><Icon name="check" /></span><h2 style={{ fontSize: 26, marginTop: 16 }}>{ref ? 'Thank you! We have your application.' : 'Thank you! We have your request.'}</h2><p className="muted" style={{ lineHeight: 1.6 }}>{ref ? 'Our partnerships team will review it and reply within two business days with the next steps and your partner agreement.' : 'A strategist will reply within one business day, and your free analysis report will reach you within 24 hours.'}</p></div>
          ) : (
            <form action={submitContact} className="scard" style={{ padding: 36, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: 16, boxShadow: '0 24px 50px rgba(18,27,69,.08)' }}>
              <input type="hidden" name="page" value={ctx.slug} />
              <input type="hidden" name="formType" value={d.formType || 'agency'} />
              <input type="text" name="company_website" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ position: 'absolute', left: -9999 }} />
              <b style={{ gridColumn: '1 / -1', font: '800 24px var(--head)' }}>{d.formTitle}</b>
              {ctx.error && <p className="error-box" style={{ gridColumn: '1 / -1', margin: 0 }}>{ctx.error}</p>}
              <label className="field">Full name<input className="input" name="name" required maxLength={80} autoComplete="name" /></label>
              <label className="field">{ref ? 'Profession or company' : 'Company'}<input className="input" name="company" maxLength={100} autoComplete="organization" placeholder={ref ? 'e.g. Freelance web designer' : undefined} /></label>
              <label className="field">{ref ? 'Email' : 'Work email'}<input className="input" type="email" name="email" required maxLength={120} autoComplete="email" /></label>
              <label className="field">Phone{ref && ' / WhatsApp'}<input className="input" type="tel" name="phone" required={ref} maxLength={30} autoComplete="tel" /></label>
              <label className="field" style={ref ? { gridColumn: '1 / -1' } : undefined}>{ref ? 'Website or LinkedIn (optional)' : 'Website'}<input className="input" name="website" maxLength={200} placeholder={ref ? 'linkedin.com/in/yourname' : 'yourwebsite.com'} /></label>
              {!ref && <label className="field">Monthly marketing budget<select className="input" name="budget" defaultValue=""><option value="">Select a range</option><option>Under $1,000</option><option>$1,000 – $3,000</option><option>$3,000 – $10,000</option><option>$10,000+</option></select></label>}
              {services.length > 0 && (
                <fieldset style={{ gridColumn: '1 / -1', border: 0, padding: 0, margin: 0 }}>
                  <legend style={{ fontSize: 13, fontWeight: 600, marginBottom: 10 }}>{ref ? 'Who could you refer?' : <>Services you&apos;re interested in</>}</legend>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
                    {services.map((s) => <label key={s.name} style={{ display: 'flex', alignItems: 'center', gap: 8, border: '1px solid #d5dae8', borderRadius: 999, padding: '10px 14px', fontSize: 14 }}><input type="checkbox" name="services" value={s.name} /> {s.name}</label>)}
                  </div>
                </fieldset>
              )}
              <label className="field" style={{ gridColumn: '1 / -1' }}>{ref ? 'How would you introduce clients to us?' : 'Tell us about your goals'}<textarea className="input" name="message" rows={4} maxLength={3000} placeholder={ref ? 'Tell us about your network and the kind of businesses you know.' : 'What would you like to achieve in the next 6–12 months?'} /></label>
              <button className="btn btn-red btn-lg" style={{ gridColumn: '1 / -1' }} type="submit">{d.buttonText}</button>
              {has(d.note) && <p className="small muted" style={{ gridColumn: '1 / -1', margin: 0, textAlign: 'center' }}>{d.note}</p>}
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

async function Offices({ d }: { d: any }) {
  const { site } = await getSettings();
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container">
        {has(d.heading) && <h2 className="h2" style={{ marginBottom: 36 }}>{d.heading}</h2>}
        <div className="cards c2" style={{ gap: 24 }}>
          {site.offices.map((o) => (
            <div key={o.label} className="scard" style={{ padding: 0, overflow: 'hidden' }}>
              {d.showMaps && has(o.mapImage) && <img src={o.mapImage} alt={`Map: ${o.city}`} style={{ width: '100%', aspectRatio: '16/7', objectFit: 'cover', display: 'block' }} />}
              <div style={{ padding: 30 }}>
                <div className="small" style={{ fontWeight: 700, color: 'var(--red)', letterSpacing: '.08em', textTransform: 'uppercase' }}>{o.label}</div>
                <div style={{ font: '700 23px var(--head)', marginTop: 8 }}>{o.city}</div>
                <p className="muted" style={{ lineHeight: 1.7, margin: '10px 0 0' }}>{o.address}<br /><a href={'tel:' + o.phone.replace(/[^+\d]/g, '')} style={{ fontWeight: 600 }}>{o.phone}</a></p>
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.address)}`} target="_blank" rel="noopener" className="small" style={{ display: 'inline-block', marginTop: 10, fontWeight: 700 }}>Get directions →</a>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

async function BlogList({ d }: { d: any }) {
  const posts = await listPosts({ limit: Number(d.limit) || 6 });
  const featured = posts.find((p) => p.featured);
  const rest = posts.filter((p) => p !== featured);
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container">
        <Head d={d} />
        {featured && (
          <Link href={`/blog/${featured.slug}`} className="scard card-link" style={{ padding: 0, overflow: 'hidden', flexDirection: 'row', flexWrap: 'wrap', gap: 0, marginBottom: 32 }}>
            {featured.cover ? <img src={featured.cover} alt="" style={{ flex: '1.2 1 420px', minWidth: 0, aspectRatio: '16/10', objectFit: 'cover' }} /> : <PostCover category={featured.category} style={{ flex: '1.2 1 420px', aspectRatio: '16/10' }} />}
            <div style={{ flex: '1 1 360px', padding: 40, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
              <div className="small" style={{ fontWeight: 700, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '.08em' }}>Featured · {featured.category}</div>
              <h2 style={{ fontSize: 30, lineHeight: 1.2, marginTop: 12 }}>{featured.title}</h2>
              <p className="muted" style={{ lineHeight: 1.65 }}>{featured.excerpt}</p>
              <b style={{ color: 'var(--blue)' }}>Read article →</b>
            </div>
          </Link>
        )}
        <div className="cards c3" style={{ gap: 24 }}>
          {rest.map((p) => (
            <Link key={p.id} href={`/blog/${p.slug}`} className="scard card-link" style={{ padding: 0, overflow: 'hidden', gap: 0 }}>
              {p.cover ? <img src={p.cover} alt="" loading="lazy" style={{ width: '100%', aspectRatio: '16/10', objectFit: 'cover' }} /> : <PostCover category={p.category} style={{ aspectRatio: '16/10' }} />}
              <div style={{ padding: '22px 24px 26px' }}>
                <div className="small" style={{ fontWeight: 700, color: 'var(--red)', textTransform: 'uppercase', letterSpacing: '.08em' }}>{p.category}</div>
                <h3 style={{ fontSize: 20, lineHeight: 1.3, marginTop: 10 }}>{p.title}</h3>
                <p className="muted" style={{ fontSize: 15, lineHeight: 1.6 }}>{p.excerpt}</p>
                <div className="small muted">{new Date(p.published_at).toLocaleDateString('en-US', { dateStyle: 'medium' })} · {readingTime(p.body)} min read</div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

function RichText({ d }: { d: any }) {
  return (
    <section className={`sec ${bgc(d.bg)}`}>
      <div className="container" style={{ maxWidth: d.width === 'wide' ? 1100 : 780 }}>
        {has(d.heading) && <h2 className="h2" style={{ marginBottom: 8 }}>{d.heading}</h2>}
        <div className="prose" dangerouslySetInnerHTML={{ __html: renderMarkdown(d.body || '') }} />
      </div>
    </section>
  );
}

function Html({ d }: { d: any }) {
  return <section className={`sec tight ${bgc(d.bg)}`}><div className="container" dangerouslySetInnerHTML={{ __html: d.code || '' }} /></section>;
}

const R: Record<string, (p: { d: any; ctx: Ctx }) => any> = {
  hero: Hero, logos: Logos, badges: Badges, featureSplit: FeatureSplit, servicesGrid: ServicesGrid, steps: Steps, cards: Cards, links: Links, cases: Cases, caseGrid: CaseGrid, caseOverview: CaseOverview,
  stats: Stats, gallery: Gallery, split: Split, testimonials: Testimonials, faq: Faq, cta: Cta, analyzerPromo: AnalyzerPromo, contact: Contact, offices: Offices,
  blogList: BlogList, richText: RichText, html: Html,
};

export default function Sections({ sections, ctx }: { sections: Section[]; ctx: Ctx }) {
  const shown = sections.filter((s) => !s.hidden && R[s.type]);
  // A page without a hero still needs one H1: the first section's heading becomes it.
  const needH1 = shown.length > 0 && !shown.some((s) => s.type === 'hero' || s.type === 'pageHeader');
  return <>{shown.map((s, i) => { const C = R[s.type]; return <C key={s.id} d={needH1 && i === 0 ? { ...s.data, asH1: true } : s.data || {}} ctx={ctx} />; })}</>;
}
