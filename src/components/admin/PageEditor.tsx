'use client';
import { useState } from 'react';
import Link from 'next/link';
import { SECTIONS, SECTION_MAP, ICONS, type Section, type SeoFields } from '../../cms/schema';
import Fields from './FieldEditor';
import SeoPanel from './SeoPanel';
import { useSave } from './useSave';

interface PageData {
  id: string; title: string; slug: string; kind: 'page' | 'service'; published: boolean; sort: number;
  seo: SeoFields; card: { title?: string; text?: string; tags?: string[]; icon?: string; featured?: boolean }; sections: Section[];
}

const newSectionId = () => 's' + Math.random().toString(36).slice(2, 10);

export default function PageEditor({ initial, isAdmin, siteUrl, titleTemplate, defaultDesc }: { initial: PageData; isAdmin: boolean; siteUrl: string; titleTemplate: string; defaultDesc: string }) {
  const [p, setP] = useState<PageData>(initial);
  const [open, setOpen] = useState<string | null>(initial.sections[0]?.id ?? null);
  const [tab, setTab] = useState<'content' | 'seo' | 'settings'>('content');
  const [addType, setAddType] = useState('');
  const s = useSave();
  const update = (patch: Partial<PageData>) => { setP((x) => ({ ...x, ...patch })); s.touch(); };
  const setSections = (sections: Section[]) => update({ sections });
  const move = (i: number, d: number) => { const a = [...p.sections]; const [x] = a.splice(i, 1); a.splice(i + d, 0, x); setSections(a); };
  const types = SECTIONS.filter((d) => isAdmin || d.type !== 'html');
  const isHome = initial.slug === '';
  const url = `${siteUrl.replace(/\/$/, '')}/${p.slug}`;

  async function onSave() {
    const r = await s.save({ action: 'savePage', page: p });
    if (r?.slug !== undefined && r.slug !== p.slug) setP((x) => ({ ...x, slug: r.slug }));
  }

  return (
    <div>
      <div className="sticky-bar">
        <div style={{ minWidth: 0 }}>
          <Link href="/admin/site" className="small">← All pages</Link>
          <h1 style={{ fontSize: 24, marginTop: 4 }}>{p.title} <span className={`pill ${p.published ? 'pass' : 'warn'}`} style={{ verticalAlign: 'middle' }}>{p.published ? 'Published' : 'Draft'}</span></h1>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
          {s.dirty && !s.busy && <span className="small" style={{ color: 'var(--mid)', fontWeight: 600 }}>Unsaved changes</span>}
          <a className="btn btn-ghost" href={`/${p.slug}${p.published ? '' : '?preview=1'}`} target="_blank" rel="noreferrer">View page ↗</a>
          <button className="btn btn-red" onClick={onSave} disabled={s.busy}>{s.busy ? 'Saving…' : 'Save changes'}</button>
        </div>
      </div>
      {s.err && <p className="error-box" role="alert">{s.err}</p>}
      {s.msg && <p className="ok-box" role="status">{s.msg}</p>}

      <div style={{ display: 'flex', gap: 8, margin: '6px 0 16px' }} role="tablist">
        {(['content', 'seo', 'settings'] as const).map((t) => (
          <button key={t} role="tab" aria-selected={tab === t} className="ibtn" style={tab === t ? { background: 'var(--ink)', color: '#fff', borderColor: 'var(--ink)' } : undefined} onClick={() => setTab(t)}>
            {t === 'content' ? 'Content & images' : t === 'seo' ? 'SEO' : 'Page settings'}
          </button>
        ))}
      </div>

      {tab === 'content' && (
        <div style={{ display: 'grid', gap: 12 }}>
          {p.sections.length === 0 && <p className="muted">This page has no sections yet. Add one below.</p>}
          {p.sections.map((sec, i) => {
            const def = SECTION_MAP[sec.type];
            const isOpen = open === sec.id;
            const locked = sec.type === 'html' && !isAdmin;
            const summary = sec.data.heading || sec.data.title || sec.data.formTitle || '';
            return (
              <div key={sec.id} className="ed-sec" style={sec.hidden ? { opacity: .6 } : undefined}>
                <header onClick={() => setOpen(isOpen ? null : sec.id)}>
                  <span className="pill info">{i + 1}</span>
                  <b>{def?.label || sec.type}{summary && <span className="muted" style={{ fontWeight: 400 }}> — {String(summary).slice(0, 60)}</span>}{sec.hidden && <span className="pill warn" style={{ marginLeft: 8 }}>Hidden</span>}</b>
                  <span style={{ display: 'flex', gap: 6 }} onClick={(e) => e.stopPropagation()}>
                    <button type="button" className="ibtn" aria-label="Move section up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
                    <button type="button" className="ibtn" aria-label="Move section down" disabled={i === p.sections.length - 1} onClick={() => move(i, 1)}>↓</button>
                    <button type="button" className="ibtn" onClick={() => setSections(p.sections.map((x) => (x.id === sec.id ? { ...x, hidden: !x.hidden } : x)))}>{sec.hidden ? 'Show' : 'Hide'}</button>
                    <button type="button" className="ibtn" disabled={locked} onClick={() => { const copy = { ...structuredClone(sec), id: newSectionId() }; const a = [...p.sections]; a.splice(i + 1, 0, copy); setSections(a); }}>Duplicate</button>
                    <button type="button" className="ibtn danger" disabled={locked} onClick={() => { if (confirm(`Remove the "${def?.label}" section from this page?`)) setSections(p.sections.filter((x) => x.id !== sec.id)); }}>Delete</button>
                  </span>
                  <span aria-hidden="true">{isOpen ? '▾' : '▸'}</span>
                </header>
                {isOpen && def && (
                  <div className="ed-body">
                    <p className="help" style={{ margin: '10px 0 0' }}>{def.description}</p>
                    {locked ? <p className="muted">Only admins can edit Custom HTML.</p> : (
                      <Fields fields={def.fields} value={sec.data} onChange={(data) => setSections(p.sections.map((x) => (x.id === sec.id ? { ...x, data } : x)))} />
                    )}
                  </div>
                )}
              </div>
            );
          })}
          <div className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'flex-end' }}>
            <label className="field" style={{ flex: '1 1 260px' }}>Add a section
              <select className="input" value={addType} onChange={(e) => setAddType(e.target.value)}>
                <option value="">Choose a section type…</option>
                {types.map((d) => <option key={d.type} value={d.type}>{d.label} — {d.description}</option>)}
              </select>
            </label>
            <button type="button" className="btn btn-dark" disabled={!addType} onClick={() => { const d = SECTION_MAP[addType]; const sec = { id: newSectionId(), type: addType, data: structuredClone(d.defaults) }; setSections([...p.sections, sec]); setOpen(sec.id); setAddType(''); }}>+ Add section</button>
          </div>
        </div>
      )}

      {tab === 'seo' && (
        <div className="card" style={{ maxWidth: 820 }}>
          <SeoPanel seo={p.seo} onChange={(seo) => update({ seo })} fallbackTitle={p.title} fallbackDesc={defaultDesc} url={url} titleTemplate={titleTemplate} />
        </div>
      )}

      {tab === 'settings' && (
        <div className="card" style={{ maxWidth: 820, display: 'grid', gap: 14 }}>
          <label className="field">Page name (used in admin, breadcrumb and as fallback title)<input className="input" value={p.title} onChange={(e) => update({ title: e.target.value })} maxLength={150} /></label>
          <label className="field">Page address
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}><span className="muted">{siteUrl.replace(/^https?:\/\//, '')}/</span><input className="input" value={p.slug} disabled={isHome} onChange={(e) => update({ slug: e.target.value.toLowerCase() })} placeholder="about-us" /></div>
            <span className="help">{isHome ? 'This is the home page.' : 'Changing it automatically redirects the old address (301), so you keep your Google rankings.'}</span>
          </label>
          <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><input type="checkbox" checked={p.published} disabled={isHome} onChange={(e) => update({ published: e.target.checked })} style={{ width: 20, height: 20 }} /> Published (visible on the website)</label>
          <label className="field">Page type
            <select className="input" value={p.kind} onChange={(e) => update({ kind: e.target.value as any })} disabled={isHome}><option value="page">Normal page</option><option value="service">Service (appears in services grids)</option></select>
          </label>
          {p.kind === 'service' && (
            <fieldset style={{ border: '1px solid var(--line)', borderRadius: 12, padding: 14, display: 'grid', gap: 12 }}>
              <legend style={{ fontWeight: 700, padding: '0 6px' }}>Service card (shown in the services grid)</legend>
              <label className="field">Card title<input className="input" value={p.card.title || ''} onChange={(e) => update({ card: { ...p.card, title: e.target.value } })} /></label>
              <label className="field">Card text<textarea className="input" rows={2} value={p.card.text || ''} onChange={(e) => update({ card: { ...p.card, text: e.target.value } })} /></label>
              <label className="field">Tags (comma separated)<input className="input" value={(p.card.tags || []).join(', ')} onChange={(e) => update({ card: { ...p.card, tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean).slice(0, 8) } })} /></label>
              <label className="field">Icon<select className="input" value={p.card.icon || ''} onChange={(e) => update({ card: { ...p.card, icon: e.target.value } })}>{ICONS.map((i) => <option key={i} value={i}>{i}</option>)}</select></label>
              <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><input type="checkbox" checked={!!p.card.featured} onChange={(e) => update({ card: { ...p.card, featured: e.target.checked } })} style={{ width: 20, height: 20 }} /> Featured (shown in the home page services grid)</label>
              <label className="field">Order (lower shows first)<input className="input" type="number" min={0} value={p.sort} onChange={(e) => update({ sort: Math.max(0, Number(e.target.value) || 0) })} /></label>
            </fieldset>
          )}
        </div>
      )}
    </div>
  );
}
