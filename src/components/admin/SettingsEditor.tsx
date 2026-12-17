'use client';
import { useState } from 'react';
import type { Field } from '../../cms/schema';
import Fields from './FieldEditor';
import { useSave } from './useSave';

export default function SettingsEditor({ settingsKey, initial, fields, title, intro }: { settingsKey: 'site' | 'seo'; initial: Record<string, any>; fields: Field[]; title: string; intro: string }) {
  const [v, setV] = useState(initial);
  const s = useSave();
  return (
    <div>
      <div className="sticky-bar">
        <div><h1 style={{ fontSize: 26 }}>{title}</h1><p className="muted" style={{ margin: '4px 0 0' }}>{intro}</p></div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {s.dirty && !s.busy && <span className="small" style={{ color: 'var(--mid)', fontWeight: 600 }}>Unsaved changes</span>}
          <button className="btn btn-red" disabled={s.busy} onClick={() => s.save({ action: 'saveSettings', key: settingsKey, value: v })}>{s.busy ? 'Saving…' : 'Save changes'}</button>
        </div>
      </div>
      {s.err && <p className="error-box" role="alert">{s.err}</p>}
      {s.msg && <p className="ok-box" role="status">{s.msg}</p>}
      <div className="card" style={{ maxWidth: 900, display: 'grid', gap: 16 }}>
        <Fields fields={fields} value={v} onChange={(x) => { setV(x); s.touch(); }} />
      </div>
    </div>
  );
}
