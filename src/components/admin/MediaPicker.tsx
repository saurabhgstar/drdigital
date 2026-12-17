'use client';
/* eslint-disable @next/next/no-img-element */
import { useCallback, useEffect, useRef, useState } from 'react';

export interface MediaItem { id: string; url: string; name: string; alt: string | null; mime: string; size: number }

export function useMedia() {
  const [items, setItems] = useState<MediaItem[] | null>(null);
  const [error, setError] = useState('');
  const load = useCallback(async () => {
    const r = await fetch('/api/admin/media');
    if (r.ok) setItems(await r.json()); else setError('Could not load images.');
  }, []);
  useEffect(() => { load(); }, [load]);
  const upload = async (files: FileList | File[]) => {
    setError('');
    const fd = new FormData();
    Array.from(files).forEach((f) => fd.append('file', f));
    const r = await fetch('/api/admin/media', { method: 'POST', body: fd });
    const j = await r.json();
    if (!r.ok) { setError(j.error || 'Upload failed'); return [] as MediaItem[]; }
    await load();
    return j as MediaItem[];
  };
  return { items, error, setError, load, upload };
}

export function UploadButton({ onFiles, label = 'Upload images', multiple = true }: { onFiles: (f: FileList) => void; label?: string; multiple?: boolean }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <>
      <button type="button" className="btn btn-dark" onClick={() => ref.current?.click()}>{label}</button>
      <input ref={ref} type="file" accept="image/*" multiple={multiple} hidden onChange={(e) => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ''; }} />
    </>
  );
}

function Library({ onPick, onClose }: { onPick: (m: MediaItem) => void; onClose: () => void }) {
  const { items, error, upload } = useMedia();
  const [filter, setFilter] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const shown = (items || []).filter((m) => !filter || (m.name + ' ' + (m.alt || '')).toLowerCase().includes(filter.toLowerCase()));
  return (
    <div className="modal-back" onClick={onClose}>
      <div className="modal" role="dialog" aria-modal="true" aria-label="Choose an image" onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', padding: 16, borderBottom: '1px solid var(--line)' }}>
          <b style={{ fontSize: 18, flex: 1 }}>Choose an image</b>
          <input className="input" style={{ width: 220 }} placeholder="Search images" value={filter} onChange={(e) => setFilter(e.target.value)} />
          <UploadButton label={busy ? 'Uploading…' : 'Upload new'} multiple={false} onFiles={async (f) => { setBusy(true); const up = await upload(f); setBusy(false); if (up[0]) onPick(up[0]); }} />
          <button type="button" className="ibtn" onClick={onClose}>Close</button>
        </div>
        {error && <p className="error-box" style={{ margin: 12 }}>{error}</p>}
        <div style={{ overflow: 'auto', padding: 16 }}>
          {items === null ? <p className="muted">Loading…</p> : shown.length === 0 ? <p className="muted">No images yet. Upload one with the button above.</p> : (
            <div className="media-grid">
              {shown.map((m) => (
                <button type="button" key={m.id} className="tile" onClick={() => onPick(m)} title={m.name}>
                  <img src={m.url} alt={m.alt || ''} loading="lazy" />
                  <div style={{ padding: '6px 8px', fontSize: 12, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/** Image field: thumbnail + Choose / Remove, or paste a link. */
export default function MediaPicker({ value, onChange }: { value?: string; onChange: (url: string) => void }) {
  const [open, setOpen] = useState(false);
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
      {value ? <img src={value} alt="" className="thumb" /> : <span className="thumb" style={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, color: 'var(--muted)' }}>No image</span>}
      <button type="button" className="ibtn" onClick={() => setOpen(true)}>{value ? 'Change' : 'Choose image'}</button>
      {value && <button type="button" className="ibtn danger" onClick={() => onChange('')}>Remove</button>}
      <input className="input" style={{ flex: '1 1 200px', fontSize: 13, padding: '8px 10px' }} placeholder="or paste an image link" value={value || ''} onChange={(e) => onChange(e.target.value)} />
      {open && <Library onClose={() => setOpen(false)} onPick={(m) => { onChange(m.url); setOpen(false); }} />}
    </div>
  );
}
