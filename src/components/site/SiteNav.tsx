'use client';
/* eslint-disable @next/next/no-img-element */
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

type Col = { title: string; links: { label: string; url: string }[] };
export type NavItem = { label: string; url: string; columns: Col[] };
type Btn = { text: string; url: string } | null;

const Chevron = () => <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6" /></svg>;
const Spark = () => <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9z" /><path d="M19 15l.8 2.2L22 18l-2.2.8L19 21l-.8-2.2L16 18l2.2-.8z" /></svg>;

/** Desktop dropdown: a full-width panel under the header, so it never runs off the screen. */
function DesktopItem({ item, active, setActive, alignRight }: { item: NavItem; active: string; setActive: Dispatch<SetStateAction<string>>; alignRight: boolean }) {
  const open = active === item.label;
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const id = 'dp-' + item.label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  // Open at once, but when another menu is already open wait a moment, so moving the mouse
  // diagonally across neighbouring items does not flip menus.
  const enter = () => {
    if (timer.current) clearTimeout(timer.current);
    if (openTimer.current) clearTimeout(openTimer.current);
    if (active && active !== item.label) openTimer.current = setTimeout(() => setActive(item.label), 90);
    else setActive(item.label);
  };
  // Close only this menu: a late timer must never close a menu that has opened since.
  const leave = () => {
    if (openTimer.current) clearTimeout(openTimer.current);
    timer.current = setTimeout(() => setActive((cur) => (cur === item.label ? '' : cur)), 220);
  };
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); if (openTimer.current) clearTimeout(openTimer.current); }, []);
  const cols = item.columns;
  // Small menus get a compact card under the item; only big menus use the full-width panel.
  const compact = cols.length <= 2;
  if (compact) {
    return (
      <div className={`ditem compact${open ? ' open' : ''}`} onMouseEnter={enter} onMouseLeave={leave}>
        <Link href={item.url} className="dlink" onClick={() => setActive('')}>{item.label}</Link>
        <button type="button" className="dcaret" aria-expanded={open} aria-controls={id} aria-label={`Show ${item.label} menu`} onClick={() => setActive(open ? '' : item.label)}><Chevron /></button>
        <div id={id} className={`ddrop${alignRight ? ' right' : ''}`} hidden={!open}>
          <div className={`ddrop-in n${cols.length}`}>
            <div className="ddrop-cols">
              {cols.map((c) => (
                <div key={c.title + (c.links[0]?.url || '')} className="dcol">
                  {cols.length > 1 && c.title && <div className="dtitle">{c.title}</div>}
                  <div className="dlinks">{c.links.map((l) => <Link key={l.url + l.label} href={l.url} onClick={() => setActive('')}>{l.label}</Link>)}</div>
                </div>
              ))}
            </div>
            <Link href={item.url} className="ddrop-all" onClick={() => setActive('')}>View all {item.label} →</Link>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className={`ditem${open ? ' open' : ''}`} onMouseEnter={enter} onMouseLeave={leave}>
      <Link href={item.url} className="dlink" onClick={() => setActive('')}>{item.label}</Link>
      <button type="button" className="dcaret" aria-expanded={open} aria-controls={id} aria-label={`Show ${item.label} menu`} onClick={() => setActive(open ? '' : item.label)}><Chevron /></button>
      <div id={id} className="dpanel" hidden={!open}>
        <div className="dpanel-in">
          <div className={`dcols n${Math.min(cols.length, 4)}`}>
            {cols.map((c) => (
              <div key={c.title + (c.links[0]?.url || '')} className={`dcol${c.links.length > 9 ? ' wide' : ''}`}>
                {c.title && <div className="dtitle">{c.title}</div>}
                <div className="dlinks">{c.links.map((l) => <Link key={l.url + l.label} href={l.url} onClick={() => setActive('')}>{l.label}</Link>)}</div>
              </div>
            ))}
          </div>
          <aside className="dpromo">
            <span className="dpromo-badge"><Spark />Free tool</span>
            <b>How healthy is your website?</b>
            <p>SEO, speed, mobile and AI search scores in about a minute.</p>
            <Link href="/seo-analyzer" className="btn btn-red" onClick={() => setActive('')}>Free website audit →</Link>
            <Link href={item.url} className="dall" onClick={() => setActive('')}>View all {item.label} →</Link>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default function SiteNav({ items, logo, siteName, az, cta, phone, email }: { items: NavItem[]; logo: string; siteName: string; az: Btn; cta: Btn; phone?: { label: string; number: string }; email?: string }) {
  const [active, setActive] = useState('');
  const [open, setOpen] = useState(false);
  const [sub, setSub] = useState('');
  const pathname = usePathname();

  useEffect(() => { setOpen(false); setActive(''); }, [pathname]);
  useEffect(() => {
    document.body.classList.toggle('menu-open', open);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); setActive(''); } };
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('keydown', onKey); document.body.classList.remove('menu-open'); };
  }, [open]);

  const close = () => setOpen(false);
  return (
    <>
      <nav className="dnav" aria-label="Main">
        {items.map((it, i) => it.columns.length
          ? <DesktopItem key={it.label} item={it} active={active} setActive={setActive} alignRight={i >= items.length - 3} />
          : <Link key={it.label} href={it.url} className="dlink solo">{it.label}</Link>)}
      </nav>

      <button type="button" className="mtoggle" aria-expanded={open} aria-controls="mdrawer" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
        <span /><span /><span />
      </button>

      <div className={`mback${open ? ' show' : ''}`} onClick={close} aria-hidden="true" />
      <aside id="mdrawer" className={`mdrawer${open ? ' show' : ''}`} aria-label="Menu" aria-hidden={!open} {...(!open ? { inert: true } : {})}>
        <div className="mhead">
          <Link href="/" onClick={close} aria-label={`${siteName} home`}><img src={logo} alt={siteName} /></Link>
          <button type="button" className="mclose" onClick={close} aria-label="Close menu">×</button>
        </div>
        <div className="mbody">
          {az && (
            <Link href={az.url} className="maz" onClick={close}>
              <span className="maz-ic"><Spark /></span>
              <span><b>Free Website Analyzer</b><small>Get your website score in 60 seconds</small></span>
              <span className="maz-go">→</span>
            </Link>
          )}
          <ul className="mlist">
            {items.map((it) => {
              const isOpen = sub === it.label;
              return (
                <li key={it.label} className={`mitem${isOpen ? ' open' : ''}`}>
                  <div className="mrow">
                    <Link href={it.url} onClick={close}>{it.label}</Link>
                    {it.columns.length > 0 && <button type="button" aria-expanded={isOpen} aria-label={`Show ${it.label} links`} onClick={() => setSub(isOpen ? '' : it.label)}><Chevron /></button>}
                  </div>
                  {isOpen && (
                    <div className="msub">
                      {it.columns.length > 1 ? it.columns.map((c, i) => (
                        <details key={c.title + i} className="mgroup" open={i === 0}>
                          <summary>{c.title || it.label}<Chevron /></summary>
                          <div className="mlinks">{c.links.map((l) => <Link key={l.url + l.label} href={l.url} onClick={close}>{l.label}</Link>)}</div>
                        </details>
                      )) : (
                        <div className="mlinks">{(it.columns[0]?.links || []).map((l) => <Link key={l.url + l.label} href={l.url} onClick={close}>{l.label}</Link>)}</div>
                      )}
                      <Link href={it.url} className="mall" onClick={close}>View all {it.label} →</Link>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="mfoot">
          {cta && <Link href={cta.url} className="btn btn-red" onClick={close}>{cta.text}</Link>}
          <div className="mcontact">
            {phone && <a href={'tel:' + phone.number.replace(/[^+\d]/g, '')}>{phone.label}: {phone.number}</a>}
            {email && <a href={`mailto:${email}`}>{email}</a>}
            <Link href="/login" onClick={close}>Client login</Link>
          </div>
        </div>
      </aside>
    </>
  );
}
