'use client';
import { useState } from 'react';

export default function MobileMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="menu-toggle" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen(!open)}>{open ? 'Close' : 'Menu'}</button>
      <nav id="site-nav" className={open ? 'open' : ''} onClick={() => setOpen(false)}>{children}</nav>
    </>
  );
}
