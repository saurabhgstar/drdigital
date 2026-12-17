'use client';
/* eslint-disable @next/next/no-img-element */
import { useState } from 'react';
import { useMedia, UploadButton } from './MediaPicker';

export default function MediaManager() {
  const { items, error, setError, load, upload } = useMedia();
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState('');
  const [drag, setDrag] = useState(false);
  async function doUpload(f: FileList | File[]) { setBusy(true); await upload(f); setBusy(false); }
  return (
    <div>
      <div className="sticky-bar">
        <div><h1 style={{ fontSize: 26 }}>Media library</h1><p className="muted" style={{ margin: '4px 0 0' }}>Upload images once and use them on any page or post. Tip: compress large photos (under 300 KB) for a fast website.</p></div>
        <UploadButton label={busy ? 'Uploading…' : 'Upload images'} onFiles={doUpload} />
      </div>
      {error && <p className="error-box" role="alert">{error}</p>}
      <div onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); if (e.dataTransfer.files.length) doUpload(e.dataTransfer.files); }}
        style={{ border: `2px dashed ${drag ? 'var(--blue)' : '#c9d0e0'}`, borderRadius: 16, padding: 18, textAlign: 'center', marginBottom: 18, background: drag ? '#e9edf9' : '#fff' }}>
        <b>Drag and drop images here</b><div className="muted small">PNG, JPG, WEBP, GIF, SVG up to 8 MB each</div>
      </div>
      {items === null ? <p className="muted">Loading…</p> : items.length === 0 ? <p className="muted">No images yet.</p> : (
        <div className="media-grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(190px, 1fr))' }}>
          {items.map((m) => (
            <div key={m.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <img src={m.url} alt={m.alt || ''} loading="lazy" style={{ width: '100%', aspectRatio: '4/3', objectFit: 'cover', display: 'block', background: 'var(--bg)' }} />
              <div style={{ padding: 10, display: 'grid', gap: 8 }}>
                <div className="small" style={{ fontWeight: 600, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }} title={m.name}>{m.name}</div>
                <div className="help">{Math.round(m.size / 1024)} KB</div>
                <label className="field" style={{ fontSize: 12 }}>Alt text (describe the image)
                  <input className="input" style={{ fontSize: 13, padding: '7px 9px' }} defaultValue={m.alt || ''} onBlur={async (e) => { if (e.target.value !== (m.alt || '')) await fetch('/api/admin/media', { method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ id: m.id, alt: e.target.value }) }); }} />
                </label>
                <div style={{ display: 'flex', gap: 6 }}>
                  <button type="button" className="ibtn" onClick={() => { navigator.clipboard?.writeText(location.origin + m.url); setCopied(m.id); setTimeout(() => setCopied(''), 1500); }}>{copied === m.id ? 'Copied!' : 'Copy link'}</button>
                  <button type="button" className="ibtn danger" onClick={async () => { if (!confirm('Delete this image? Pages using it will show no image.')) return; setError(''); await fetch(`/api/admin/media?id=${m.id}`, { method: 'DELETE' }); load(); }}>Delete</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
