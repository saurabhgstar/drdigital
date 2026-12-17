'use client';
import { useState } from 'react';
import Link from 'next/link';
import type { SeoFields } from '../../cms/schema';
import MarkdownEditor from './MarkdownEditor';
import MediaPicker from './MediaPicker';
import SeoPanel from './SeoPanel';
import { useSave } from './useSave';

interface Post { id: string; title: string; slug: string; excerpt: string | null; category: string | null; cover: string | null; body: string; author: string | null; published_at: string; status: 'draft' | 'published'; featured: boolean; seo: SeoFields }

export default function PostEditor({ initial, categories, siteUrl, titleTemplate }: { initial: Post; categories: string[]; siteUrl: string; titleTemplate: string }) {
  const [p, setP] = useState<Post>(initial);
  const s = useSave();
  const up = (patch: Partial<Post>) => { setP((x) => ({ ...x, ...patch })); s.touch(); };
  async function save(status?: 'draft' | 'published') {
    const next = status ? { ...p, status } : p;
    if (status) setP(next);
    const r = await s.save({ action: 'savePost', post: next });
    if (r?.slug && r.slug !== p.slug) setP((x) => ({ ...x, slug: r.slug }));
  }
  return (
    <div>
      <div className="sticky-bar">
        <div><Link href="/admin/site/blog" className="small">← All posts</Link><h1 style={{ fontSize: 24, marginTop: 4 }}>{p.title || 'Untitled post'} <span className={`pill ${p.status === 'published' ? 'pass' : 'warn'}`} style={{ verticalAlign: 'middle' }}>{p.status === 'published' ? 'Published' : 'Draft'}</span></h1></div>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' }}>
          {s.dirty && !s.busy && <span className="small" style={{ color: 'var(--mid)', fontWeight: 600 }}>Unsaved changes</span>}
          <a className="btn btn-ghost" href={`/blog/${p.slug}?preview=1`} target="_blank" rel="noreferrer">Preview ↗</a>
          {p.status === 'published'
            ? <><button className="btn btn-ghost" disabled={s.busy} onClick={() => save('draft')}>Unpublish</button><button className="btn btn-red" disabled={s.busy} onClick={() => save()}>{s.busy ? 'Saving…' : 'Save changes'}</button></>
            : <><button className="btn btn-ghost" disabled={s.busy} onClick={() => save()}>Save draft</button><button className="btn btn-red" disabled={s.busy} onClick={() => save('published')}>Publish</button></>}
        </div>
      </div>
      {s.err && <p className="error-box" role="alert">{s.err}</p>}
      {s.msg && <p className="ok-box" role="status">{p.status === 'published' ? s.msg : 'Draft saved. It is not visible on the website until you publish it.'}</p>}
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div className="card" style={{ flex: '2 1 560px', minWidth: 0, display: 'grid', gap: 14 }}>
          <label className="field">Title<input className="input" style={{ fontSize: 20, fontWeight: 700 }} value={p.title} onChange={(e) => up({ title: e.target.value })} maxLength={200} /></label>
          <label className="field">Short summary (shown on blog cards and in Google)<textarea className="input" rows={2} value={p.excerpt || ''} onChange={(e) => up({ excerpt: e.target.value })} maxLength={400} /></label>
          <div className="field">Article<MarkdownEditor value={p.body} onChange={(body) => up({ body })} rows={22} /></div>
        </div>
        <div style={{ flex: '1 1 320px', minWidth: 0, display: 'grid', gap: 16 }}>
          <div className="card" style={{ display: 'grid', gap: 12 }}>
            <b>Post settings</b>
            <div className="field">Cover image<MediaPicker value={p.cover || ''} onChange={(cover) => up({ cover })} /></div>
            <label className="field">Category<input className="input" list="cats" value={p.category || ''} onChange={(e) => up({ category: e.target.value })} maxLength={60} /><datalist id="cats">{categories.map((c) => <option key={c} value={c} />)}</datalist></label>
            <label className="field">Author<input className="input" value={p.author || ''} onChange={(e) => up({ author: e.target.value })} maxLength={100} /></label>
            <label className="field">Publish date<input className="input" type="date" value={p.published_at} onChange={(e) => up({ published_at: e.target.value })} /><span className="help">A future date schedules the post: it appears on that day.</span></label>
            <label className="field">Address<div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span className="muted small">/blog/</span><input className="input" value={p.slug} onChange={(e) => up({ slug: e.target.value.toLowerCase() })} /></div></label>
            <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><input type="checkbox" checked={p.featured} onChange={(e) => up({ featured: e.target.checked })} style={{ width: 20, height: 20 }} /> Featured post (big card at the top of the blog)</label>
          </div>
          <div className="card"><b>SEO</b><div style={{ marginTop: 12 }}><SeoPanel seo={p.seo} onChange={(seo) => up({ seo })} fallbackTitle={p.title} fallbackDesc={p.excerpt || ''} url={`${siteUrl.replace(/\/$/, '')}/blog/${p.slug}`} titleTemplate={titleTemplate} /></div></div>
        </div>
      </div>
    </div>
  );
}
