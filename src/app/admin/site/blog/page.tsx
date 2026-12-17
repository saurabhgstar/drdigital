import Link from 'next/link';
import { requireUser } from '../../../../lib/auth';
import { listPosts } from '../../../../lib/cms';
import Flash from '../../../../components/Flash';
import { createPost, deletePost } from '../actions';

export const metadata = { title: 'Blog posts' };

export default async function BlogAdmin({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireUser(['admin', 'staff']);
  const sp = await searchParams;
  const posts = await listPosts({ includeDrafts: true });
  const today = new Date().toISOString().slice(0, 10);
  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
        <h1 style={{ fontSize: 28 }}>Blog posts</h1>
        <form action={createPost} style={{ display: 'flex', gap: 8 }}><input className="input" name="title" placeholder="New post title" style={{ width: 280 }} required maxLength={200} /><button className="btn btn-red">+ New post</button></form>
      </div>
      <Flash ok={sp.ok} err={sp.err} />
      <div className="card scroll-x" style={{ marginTop: 16 }}>
        <table className="t" style={{ minWidth: 680 }}>
          <thead><tr><th>Title</th><th>Category</th><th>Date</th><th>Status</th><th></th></tr></thead>
          <tbody>
            {posts.map((p) => (
              <tr key={p.id}>
                <td><Link href={`/admin/site/blog/${p.id}`} style={{ fontWeight: 700, color: 'var(--ink)' }}>{p.title}</Link>{p.featured && <span className="pill info" style={{ marginLeft: 6 }}>Featured</span>}</td>
                <td className="muted">{p.category || '–'}</td>
                <td className="muted">{p.published_at}</td>
                <td><span className={`pill ${p.status === 'published' ? (p.published_at > today ? 'info' : 'pass') : 'warn'}`}>{p.status === 'published' ? (p.published_at > today ? 'Scheduled' : 'Published') : 'Draft'}</span></td>
                <td className="r" style={{ whiteSpace: 'nowrap' }}>
                  <Link href={`/admin/site/blog/${p.id}`}>Edit</Link> · <a href={`/blog/${p.slug}?preview=1`} target="_blank" rel="noreferrer">View</a> ·{' '}
                  <form action={deletePost} style={{ display: 'inline' }}><input type="hidden" name="id" value={p.id} /><button style={{ background: 'none', border: 0, color: 'var(--bad)', cursor: 'pointer', padding: 0, font: 'inherit' }}>Delete</button></form>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {posts.length === 0 && <p className="muted">No posts yet.</p>}
      </div>
    </>
  );
}
