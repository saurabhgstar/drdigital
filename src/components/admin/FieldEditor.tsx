'use client';
import type { Field } from '../../cms/schema';
import MediaPicker from './MediaPicker';
import MarkdownEditor from './MarkdownEditor';

export function getPath(obj: any, key: string) {
  return key.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);
}
export function setPath(obj: any, key: string, val: any) {
  const parts = key.split('.');
  const out = { ...(obj || {}) };
  let cur = out;
  parts.slice(0, -1).forEach((p) => { cur[p] = { ...(cur[p] || {}) }; cur = cur[p]; });
  cur[parts.at(-1)!] = val;
  return out;
}

function blankItem(fields: Field[]) {
  return Object.fromEntries(fields.map((f) => [f.key, f.type === 'list' ? [] : f.type === 'toggle' ? false : '']));
}

function ListEditor({ field, value, onChange }: { field: Field; value: any[]; onChange: (v: any[]) => void }) {
  const items = Array.isArray(value) ? value : [];
  const move = (i: number, d: number) => { const a = [...items]; const [x] = a.splice(i, 1); a.splice(i + d, 0, x); onChange(a); };
  return (
    <div className="ed-list">
      {items.map((it, i) => (
        <div key={i} className="ed-item">
          <div className="ed-item-head">
            <span>{field.itemLabel ? `${field.itemLabel[0].toUpperCase()}${field.itemLabel.slice(1)} ${i + 1}` : `Item ${i + 1}`}{(it?.title || it?.name || it?.label || it?.q) ? ` — ${String(it.title || it.name || it.label || it.q).slice(0, 40)}` : ''}</span>
            <span style={{ display: 'flex', gap: 6 }}>
              <button type="button" className="ibtn" aria-label="Move up" disabled={i === 0} onClick={() => move(i, -1)}>↑</button>
              <button type="button" className="ibtn" aria-label="Move down" disabled={i === items.length - 1} onClick={() => move(i, 1)}>↓</button>
              <button type="button" className="ibtn danger" onClick={() => onChange(items.filter((_, k) => k !== i))}>Remove</button>
            </span>
          </div>
          <Fields fields={field.fields || []} value={it || {}} onChange={(v) => onChange(items.map((x, k) => (k === i ? v : x)))} />
        </div>
      ))}
      <button type="button" className="ibtn" style={{ justifySelf: 'start' }} onClick={() => onChange([...items, blankItem(field.fields || [])])}>+ Add {field.itemLabel || 'item'}</button>
    </div>
  );
}

export function FieldInput({ field, value, onChange }: { field: Field; value: any; onChange: (v: any) => void }) {
  switch (field.type) {
    case 'textarea':
      return <textarea className="input" rows={field.key === 'code' || field.key === 'address' ? 5 : 3} value={value ?? ''} onChange={(e) => onChange(e.target.value)} style={field.key === 'code' ? { fontFamily: 'monospace', fontSize: 13 } : undefined} />;
    case 'markdown':
      return <MarkdownEditor value={value ?? ''} onChange={onChange} />;
    case 'image':
      return <MediaPicker value={value} onChange={onChange} />;
    case 'select':
      return <select className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)}>{(field.options || []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select>;
    case 'toggle':
      return <input type="checkbox" checked={!!value} onChange={(e) => onChange(e.target.checked)} style={{ width: 20, height: 20 }} />;
    case 'list':
      return <ListEditor field={field} value={value} onChange={onChange} />;
    case 'url':
      return <input className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} placeholder={/video|youtube/i.test(field.key) ? 'https://www.youtube.com/watch?v=…' : '/contact or https://…'} />;
    default:
      return <input className="input" value={value ?? ''} onChange={(e) => onChange(e.target.value)} />;
  }
}

export default function Fields({ fields, value, onChange }: { fields: Field[]; value: Record<string, any>; onChange: (v: Record<string, any>) => void }) {
  return (
    <>
      {fields.map((f) => {
        const v = getPath(value, f.key);
        const set = (x: any) => onChange(setPath(value, f.key, x));
        if (f.type === 'list' || f.type === 'image' || f.type === 'markdown') {
          return (
            <div key={f.key} className="field" role="group" aria-label={f.label}>
              <span>{f.label}{f.help && <span className="help"> — {f.help}</span>}</span>
              <FieldInput field={f} value={v} onChange={set} />
            </div>
          );
        }
        return (
          <label key={f.key} className="field" style={f.type === 'toggle' ? { flexDirection: 'row', alignItems: 'center', gap: 10 } : undefined}>
            {f.type === 'toggle' && <FieldInput field={f} value={v} onChange={set} />}
            <span>{f.label}{f.help && <span className="help"> — {f.help}</span>}</span>
            {f.type !== 'toggle' && <FieldInput field={f} value={v} onChange={set} />}
          </label>
        );
      })}
    </>
  );
}
