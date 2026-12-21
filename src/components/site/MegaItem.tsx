'use client';
import { useState } from 'react';
import Link from 'next/link';

/** A header item with a dropdown: opens on hover/focus on desktop and as an accordion on mobile. */
export default function MegaItem({ label, url, columns }: { label: string; url: string; columns: { title: string; links: { label: string; url: string }[] }[] }) {
  const [open, setOpen] = useState(false);
  const id = 'mega-' + label.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  return (
    <div className={`nav-item${open ? ' open' : ''}`} onMouseLeave={() => setOpen(false)}>
      <Link href={url} className="nav-link has-menu">{label}</Link>
      <button type="button" className="caret-btn" aria-expanded={open} aria-controls={id} aria-label={`Show ${label} menu`}
        onClick={(e) => { e.stopPropagation(); setOpen(!open); }}>▾</button>
      <div id={id} className={`mega cols-${Math.min(columns.length, 4)}`}>
        <div className="mega-grid">
          {columns.map((c) => (
            <div key={c.title + c.links[0]?.url} className="mega-col">
              {c.title && <div className="mega-title">{c.title}</div>}
              {c.links.map((l) => <Link key={l.url + l.label} href={l.url}>{l.label}</Link>)}
            </div>
          ))}
        </div>
        <Link href={url} className="mega-all">View all {label} →</Link>
      </div>
    </div>
  );
}
