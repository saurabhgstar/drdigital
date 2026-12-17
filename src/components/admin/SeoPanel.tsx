'use client';
import type { SeoFields } from '../../cms/schema';
import MediaPicker from './MediaPicker';

function Count({ n, min, max }: { n: number; min: number; max: number }) {
  const color = n === 0 ? 'var(--muted)' : n < min || n > max ? 'var(--mid)' : 'var(--good)';
  return <span className="counter" style={{ color }}>{n} characters {n === 0 ? '' : n < min ? '(a bit short)' : n > max ? '(too long, may be cut off)' : '(good length)'}</span>;
}

/** Per-page SEO: title, description, social image, canonical, noindex, with a Google preview. */
export default function SeoPanel({ seo, onChange, fallbackTitle, fallbackDesc, url, titleTemplate }: { seo: SeoFields; onChange: (s: SeoFields) => void; fallbackTitle: string; fallbackDesc: string; url: string; titleTemplate: string }) {
  const set = (k: keyof SeoFields, v: any) => onChange({ ...seo, [k]: v });
  const title = seo.title || fallbackTitle;
  const shownTitle = url.endsWith('/') && url.split('/').length <= 4 ? title : (titleTemplate || '%s').replace('%s', title);
  return (
    <div style={{ display: 'grid', gap: 14 }}>
      <div className="serp" aria-label="Google preview">
        <div className="u">{url}</div>
        <div className="t">{shownTitle.length > 62 ? shownTitle.slice(0, 60) + '…' : shownTitle}</div>
        <div className="d">{(seo.description || fallbackDesc).slice(0, 158)}{(seo.description || fallbackDesc).length > 158 ? '…' : ''}</div>
      </div>
      <label className="field">SEO title <Count n={(seo.title || '').length} min={30} max={60} /><input className="input" value={seo.title || ''} placeholder={fallbackTitle} onChange={(e) => set('title', e.target.value)} maxLength={200} /></label>
      <label className="field">Meta description <Count n={(seo.description || '').length} min={120} max={160} /><textarea className="input" rows={3} value={seo.description || ''} placeholder={fallbackDesc} onChange={(e) => set('description', e.target.value)} maxLength={400} /></label>
      <label className="field">Focus keywords (optional, comma separated)<input className="input" value={seo.keywords || ''} onChange={(e) => set('keywords', e.target.value)} maxLength={300} /></label>
      <div className="field" style={{ display: 'grid', gap: 6, fontSize: 13, fontWeight: 600 }}>Social share image (1200×630; uses the default if empty)<MediaPicker value={seo.ogImage} onChange={(v) => set('ogImage', v)} /></div>
      <label className="field">Canonical URL (leave empty unless this page copies another)<input className="input" value={seo.canonical || ''} onChange={(e) => set('canonical', e.target.value)} placeholder="https://…" /></label>
      <label className="field" style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}><input type="checkbox" checked={!!seo.noindex} onChange={(e) => set('noindex', e.target.checked)} style={{ width: 20, height: 20 }} /> Hide this page from Google (noindex) and from the sitemap</label>
    </div>
  );
}
