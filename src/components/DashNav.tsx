'use client';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

const LINKS = [
  ['/dashboard', 'Overview'],
  ['/dashboard/rankings', 'Rankings'],
  ['/dashboard/reports', 'Reports'],
  ['/dashboard/compare', 'Compare reports'],
  ['/dashboard/seo-reports', 'SEO analyzer reports'],
];

export default function DashNav() {
  const path = usePathname();
  const client = useSearchParams().get('client');
  const suffix = client ? `?client=${encodeURIComponent(client)}` : '';
  return (
    <>
      {LINKS.map(([href, label]) => (
        <Link key={href} href={href + suffix} className={`nav${path === href ? ' on' : ''}`} aria-current={path === href ? 'page' : undefined}>
          {label}
        </Link>
      ))}
    </>
  );
}
