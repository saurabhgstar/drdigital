import type { Metadata } from 'next';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import Sections from '../../../components/site/Sections';
import { absUrl, findRedirect, getPage, getSettings } from '../../../lib/cms';
import { q } from '../../../lib/db';
import { getUser, isTeam } from '../../../lib/auth';

type Props = { params: Promise<{ slug?: string[] }>; searchParams: Promise<{ sent?: string; e?: string; preview?: string }> };

const toSlug = (parts?: string[]) => (parts || []).map(decodeURIComponent).join('/').toLowerCase();

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = toSlug((await params).slug);
  const page = await getPage(slug);
  if (!page) return {};
  const { seo: def } = await getSettings();
  const title = page.seo.title || page.title;
  const description = page.seo.description || def.defaultDescription;
  const url = absUrl(def.siteUrl, page.seo.canonical || '/' + slug);
  const image = absUrl(def.siteUrl, page.seo.ogImage || def.defaultOgImage);
  return {
    title: slug === '' ? { absolute: title } : title,
    description,
    keywords: page.seo.keywords || undefined,
    alternates: { canonical: url },
    robots: page.seo.noindex ? { index: false, follow: true } : undefined,
    openGraph: { title, description, url, type: 'website', images: image ? [{ url: image }] : undefined, siteName: (await getSettings()).site.siteName },
    twitter: { card: 'summary_large_image', title, description, images: image ? [image] : undefined },
  };
}

export default async function CmsPage({ params, searchParams }: Props) {
  const parts = (await params).slug;
  const slug = toSlug(parts);
  const sp = await searchParams;
  const user = sp.preview ? await getUser() : null;
  const page = await getPage(slug, isTeam(user));
  if (!page) {
    const r = await findRedirect('/' + slug);
    if (r) (r.code === 302 ? redirect : permanentRedirect)(r.to_path);
    notFound();
  }
  const { seo, site } = await getSettings();
  const service = page.kind === 'service'
    ? { '@context': 'https://schema.org', '@type': 'Service', name: page.card.title || page.title, description: page.seo.description || page.card.text, provider: { '@type': 'Organization', name: site.siteName, url: seo.siteUrl }, areaServed: ['US', 'IN'] }
    : null;
  // Breadcrumb trail from the parent paths (e.g. Locations / India for /locations/india/noida)
  const segs = slug ? slug.split('/') : [];
  const parents = segs.slice(0, -1).map((_, i) => segs.slice(0, i + 1).join('/'));
  const rows = parents.length ? await q<any>('SELECT slug, title, published FROM pages WHERE slug = ANY($1)', [parents]) : [];
  const crumbs = parents.map((p) => {
    const r = rows.find((x) => x.slug === p);
    return { label: r?.title || p.split('/').pop()!.replace(/-/g, ' ').replace(/\b\w/g, (c: string) => c.toUpperCase()), url: '/' + p, live: !!r?.published };
  }).filter((c) => c.live);
  const breadcrumbLd = slug ? {
    '@context': 'https://schema.org', '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', url: absUrl(seo.siteUrl, '/') }, ...crumbs.map((c) => ({ name: c.label, url: absUrl(seo.siteUrl, c.url) })), { name: page.title, url: absUrl(seo.siteUrl, '/' + slug) }]
      .map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: c.url })),
  } : null;
  return (
    <>
      {!page.published && <div style={{ background: '#fdf1dc', color: '#9a5b00', textAlign: 'center', padding: 10, fontWeight: 600 }}>Draft preview: this page is not published yet.</div>}
      <Sections sections={page.sections} ctx={{ slug, title: page.title, crumbs, sent: sp.sent === '1', error: sp.e ? 'Please enter your name and a valid email address.' : undefined }} />
      {breadcrumbLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbLd).replace(/</g, '\\u003c') }} />}
      {service && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(service).replace(/</g, '\\u003c') }} />}
    </>
  );
}
