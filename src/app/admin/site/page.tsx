import Link from 'next/link';
import { requireUser } from '../../../lib/auth';
import { listPages } from '../../../lib/cms';
import Flash from '../../../components/Flash';
import { createPage, deletePage } from './actions';

export const metadata = { title: 'Website pages' };

export default async function SitePages({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  const me = await requireUser(['admin', 'staff']);
  const sp = await searchParams;
  const pages = await listPages();
  const groups: [string, typeof pages][] = [['Pages', pages.filter((p) => p.kind === 'page')], ['Service pages', pages.filter((p) => p.kind === 'service')]];
  return (
    <>
      <h1 style={{ fontSize: 28 }}>Website pages</h1>
      <p className="muted" style={{ marginTop: 6 }}>Edit text, images, sections and SEO of every page. Changes go live as soon as you save.</p>
      <Flash ok={sp.ok} err={sp.err} />
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div style={{ flex: '2 1 560px', minWidth: 0, display: 'grid', gap: 18 }}>
          {groups.map(([title, list]) => (
            <div key={title} className="card scroll-x">
              <b style={{ fontSize: 18 }}>{title} ({list.length})</b>
              <table className="t" style={{ marginTop: 10, minWidth: 560 }}>
                <thead><tr><th>Page</th><th>Address</th><th>Status</th><th>SEO</th><th></th></tr></thead>
                <tbody>
                  {list.map((p) => {
                    const seoOk = !!p.seo.title && !!p.seo.description;
                    return (
                      <tr key={p.id}>
                        <td><Link href={`/admin/site/pages/${p.id}`} style={{ fontWeight: 700, color: 'var(--ink)' }}>{p.title}</Link></td>
                        <td className="muted">/{p.slug}</td>
                        <td><span className={`pill ${p.published ? 'pass' : 'warn'}`}>{p.published ? 'Published' : 'Draft'}</span>{p.seo.noindex && <span className="pill info" style={{ marginLeft: 6 }}>noindex</span>}</td>
                        <td><span className={`pill ${seoOk ? 'pass' : 'warn'}`}>{seoOk ? 'Set' : 'Missing'}</span></td>
                        <td className="r" style={{ whiteSpace: 'nowrap' }}>
                          <Link href={`/admin/site/pages/${p.id}`}>Edit</Link> · <a href={`/${p.slug}${p.published ? '' : '?preview=1'}`} target="_blank" rel="noreferrer">View</a>
                          {me.role === 'admin' && p.slug !== '' && (
                            <details style={{ display: 'inline-block', marginLeft: 8 }}>
                              <summary style={{ cursor: 'pointer', color: 'var(--bad)', display: 'inline' }}>Delete</summary>
                              <form action={deletePage} style={{ display: 'grid', gap: 6, marginTop: 8, textAlign: 'left' }}>
                                <input type="hidden" name="id" value={p.id} />
                                <label className="help">Send visitors of /{p.slug} to (recommended):<input className="input" name="redirectTo" defaultValue={p.kind === 'service' ? '/services' : '/'} /></label>
                                <button className="btn" style={{ background: '#fde8e9', color: 'var(--bad)', padding: '8px 12px' }}>Delete page</button>
                              </form>
                            </details>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ))}
        </div>
        <form action={createPage} className="card" style={{ flex: '1 1 300px', display: 'grid', gap: 12 }}>
          <b style={{ fontSize: 18 }}>Create a new page</b>
          <label className="field">Page name<input className="input" name="title" required maxLength={150} placeholder="e.g. Local SEO for Dentists" /></label>
          <label className="field">Address (optional)<input className="input" name="slug" placeholder="auto from name" /></label>
          <label className="field">Type<select className="input" name="kind" defaultValue="page"><option value="page">Normal page</option><option value="service">Service page</option></select></label>
          <label className="field">Start from
            <select className="input" name="template" defaultValue="basic"><option value="basic">Basic layout (hero + text + call to action)</option><option value="service">Copy of a service page layout</option><option value="blank">Blank page</option></select>
          </label>
          <button className="btn btn-red" type="submit">Create page</button>
          <p className="help" style={{ margin: 0 }}>New pages start as drafts. Publish them from Page settings when ready.</p>
        </form>
      </div>
    </>
  );
}
