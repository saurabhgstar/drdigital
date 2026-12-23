import './globals.css';
import type { Metadata } from 'next';
import { headers } from 'next/headers';
import { absUrl, getSettings } from '../lib/cms';
import { snippetToElements } from '../lib/codeInject';

const PRIVATE = ['/admin', '/dashboard', '/login', '/setup'];

export async function generateMetadata(): Promise<Metadata> {
  const { seo, site } = await getSettings();
  return {
    metadataBase: new URL(seo.siteUrl),
    title: { default: seo.defaultTitle, template: seo.titleTemplate || `%s | ${site.siteName}` },
    description: seo.defaultDescription,
    icons: { icon: site.favicon || site.logo || '/logo.png' },
    verification: { google: seo.googleVerification || undefined, other: seo.bingVerification ? { 'msvalidate.01': seo.bingVerification } : undefined },
    openGraph: { siteName: site.siteName, images: seo.defaultOgImage ? [{ url: seo.defaultOgImage }] : undefined },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const path = (await headers()).get('x-pathname') || '/';
  const isPublic = !PRIVATE.some((p) => path === p || path.startsWith(p + '/'));
  const { code, site, seo } = await getSettings();
  const org = {
    '@context': 'https://schema.org', '@type': seo.orgType || 'Organization', name: site.siteName, url: seo.siteUrl, logo: absUrl(seo.siteUrl, site.logo),
    telephone: site.phones[0]?.number, email: site.emails[0]?.email, sameAs: site.socials.map((s) => s.url),
    address: site.offices.map((o) => ({ '@type': 'PostalAddress', streetAddress: o.address })),
    ...(site.parentCompany?.name ? { parentOrganization: { '@type': 'Organization', name: site.parentCompany.name, url: site.parentCompany.url || undefined } } : {}),
  };
  return (
    <html lang="en">
      <head>
        {isPublic && snippetToElements(code.head, 'head')}
        {isPublic && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(org).replace(/</g, '\\u003c') }} />}
      </head>
      <body>
        {isPublic && snippetToElements(code.bodyStart, 'body')}
        {children}
        {isPublic && snippetToElements(code.bodyEnd, 'body')}
      </body>
    </html>
  );
}
