import type { MetadataRoute } from 'next';
import { absUrl, getSettings, listPages, listPosts } from '../lib/cms';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { seo } = await getSettings();
  const pages = (await listPages()).filter((p) => p.published && !p.seo.noindex);
  const posts = (await listPosts()).filter((p) => !p.seo.noindex);
  return [
    ...pages.map((p) => ({ url: absUrl(seo.siteUrl, '/' + p.slug)!, lastModified: new Date(p.updated_at), changeFrequency: 'monthly' as const, priority: p.slug === '' ? 1 : p.kind === 'service' ? 0.8 : 0.6 })),
    { url: absUrl(seo.siteUrl, '/seo-analyzer')!, changeFrequency: 'monthly' as const, priority: 0.7 },
    { url: absUrl(seo.siteUrl, '/ai-website-checker')!, changeFrequency: 'monthly' as const, priority: 0.7 },
    ...posts.map((p) => ({ url: absUrl(seo.siteUrl, `/blog/${p.slug}`)!, lastModified: new Date(p.updated_at), changeFrequency: 'yearly' as const, priority: 0.5 })),
  ];
}
