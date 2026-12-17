'use client';
import { useState } from 'react';
import type { CodeSettings } from '../../cms/schema';
import { useSave } from './useSave';

const BOXES: { key: keyof CodeSettings; title: string; help: string }[] = [
  { key: 'head', title: 'Header code (inside <head>)', help: 'Google Analytics (gtag.js), Google Tag Manager (first part), Meta Pixel, Search Console / Bing verification meta tags, Microsoft Clarity, Hotjar.' },
  { key: 'bodyStart', title: 'Body start code (right after <body>)', help: 'Google Tag Manager <noscript> part, or anything a tool asks to place immediately after the opening body tag.' },
  { key: 'bodyEnd', title: 'Footer code (before </body>)', help: 'Live chat widgets (Tawk.to, Crisp, WhatsApp button), conversion scripts and anything a tool asks to place before the closing body tag.' },
];

export default function CodeEditor({ initial }: { initial: CodeSettings }) {
  const [v, setV] = useState(initial);
  const s = useSave();
  return (
    <div>
      <div className="sticky-bar">
        <div><h1 style={{ fontSize: 26 }}>Header &amp; footer code</h1><p className="muted" style={{ margin: '4px 0 0' }}>Paste tracking and verification codes. They are added to every public page (not to the admin or client portal).</p></div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          {s.dirty && !s.busy && <span className="small" style={{ color: 'var(--mid)', fontWeight: 600 }}>Unsaved changes</span>}
          <button className="btn btn-red" disabled={s.busy} onClick={() => s.save({ action: 'saveSettings', key: 'code', value: v })}>{s.busy ? 'Saving…' : 'Save code'}</button>
        </div>
      </div>
      {s.err && <p className="error-box" role="alert">{s.err}</p>}
      {s.msg && <p className="ok-box" role="status">{s.msg} Open the website in a new tab to check the code is working.</p>}
      <div style={{ display: 'grid', gap: 18, maxWidth: 960 }}>
        {BOXES.map((b) => (
          <div key={b.key} className="card">
            <label className="field" style={{ fontSize: 15 }}>{b.title}
              <span className="help">{b.help}</span>
              <textarea className="input" rows={9} spellCheck={false} value={v[b.key]} onChange={(e) => { setV({ ...v, [b.key]: e.target.value }); s.touch(); }} style={{ fontFamily: 'ui-monospace, monospace', fontSize: 13, background: '#0c1336', color: '#dce3fa' }} />
            </label>
          </div>
        ))}
        <div className="card" style={{ background: '#fffdf5', borderColor: '#f3e3b5' }}>
          <b>Be careful</b>
          <p className="muted small" style={{ lineHeight: 1.6, margin: '6px 0 0' }}>Only paste code from tools you trust (Google, Meta, Microsoft, your chat provider). Broken or unknown code can slow the site or stop pages from working. Supported tags: &lt;script&gt;, &lt;noscript&gt;, &lt;meta&gt;, &lt;link&gt;, &lt;style&gt; (and &lt;div&gt;/&lt;iframe&gt; in the body boxes).</p>
        </div>
      </div>
    </div>
  );
}
