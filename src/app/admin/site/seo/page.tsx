import Link from 'next/link';
import { requireUser } from '../../../../lib/auth';
import { getSettings, listPages, listPosts } from '../../../../lib/cms';
import { SEO_FIELDS } from '../../../../cms/schema';
import SettingsEditor from '../../../../components/admin/SettingsEditor';

export const metadata = { title: 'SEO settings' };

export default async function SeoSettingsPage() {
  await requireUser(['admin', 'staff']);
  const { seo } = await getSettings();
  const pages = (await listPages()).filter((p) => p.published);
  const posts = await listPosts();
  const issues = [
    ...pages.filter((p) => !p.seo.title || !p.seo.description).map((p) => ({ href: `/admin/site/pages/${p.id}`, name: p.title, what: !p.seo.title ? 'No SEO title' : 'No meta description' })),
    ...pages.filter((p) => (p.seo.title || '').length > 60).map((p) => ({ href: `/admin/site/pages/${p.id}`, name: p.title, what: 'SEO title longer than 60 characters' })),
    ...pages.filter((p) => (p.seo.description || '').length > 160).map((p) => ({ href: `/admin/site/pages/${p.id}`, name: p.title, what: 'Meta description longer than 160 characters' })),
    ...posts.filter((p) => !p.seo.description && !p.excerpt).map((p) => ({ href: `/admin/site/blog/${p.id}`, name: p.title, what: 'No summary / meta description' })),
    ...posts.filter((p) => !p.cover).map((p) => ({ href: `/admin/site/blog/${p.id}`, name: p.title, what: 'No cover image (used for social sharing)' })),
  ];
  return (
    <>
      <SettingsEditor settingsKey="seo" initial={seo} fields={SEO_FIELDS} title="SEO settings" intro="Site-wide SEO defaults. Each page and post also has its own SEO tab." />
      <div className="card" style={{ maxWidth: 900, marginTop: 18 }}>
        <b style={{ fontSize: 18 }}>SEO checklist for your pages ({issues.length})</b>
        <p className="muted small" style={{ margin: '4px 0 12px' }}>Your sitemap (<a href="/sitemap.xml" target="_blank">/sitemap.xml</a>) and robots.txt (<a href="/robots.txt" target="_blank">/robots.txt</a>) update automatically. Submit the sitemap once in Google Search Console.</p>
        {issues.length === 0 ? <p className="ok-box">All published pages and posts have SEO titles and descriptions.</p> : (
          <table className="t"><tbody>{issues.slice(0, 60).map((i, k) => <tr key={k}><td><Link href={i.href} style={{ fontWeight: 600 }}>{i.name}</Link></td><td><span className="pill warn">{i.what}</span></td></tr>)}</tbody></table>
        )}
      </div>
    </>
  );
}
