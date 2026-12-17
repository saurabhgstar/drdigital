import type { MetadataRoute } from 'next';
import { absUrl, getSettings } from '../lib/cms';

export const dynamic = 'force-dynamic';

export default async function robots(): Promise<MetadataRoute.Robots> {
  const { seo } = await getSettings();
  const extra = (seo.robotsExtra || '').split('\n').map((l) => l.trim()).filter((l) => /^disallow:/i.test(l)).map((l) => l.replace(/^disallow:\s*/i, ''));
  return {
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin', '/dashboard', '/login', '/setup', '/api/', '/seo-analyzer/report/', '/ai-website-checker/report/', ...extra] }],
    sitemap: absUrl(seo.siteUrl, '/sitemap.xml'),
  };
}
