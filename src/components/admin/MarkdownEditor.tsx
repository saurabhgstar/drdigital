'use client';
import { useRef, useState } from 'react';
import { marked } from 'marked';
import MediaPicker from './MediaPicker';

/** Simple writer-friendly editor: toolbar buttons insert Markdown, with a live preview tab. */
export default function MarkdownEditor({ value, onChange, rows = 14 }: { value: string; onChange: (v: string) => void; rows?: number }) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const [tab, setTab] = useState<'write' | 'preview'>('write');
  const [img, setImg] = useState(false);

  function wrap(before: string, after = '', placeholder = 'text') {
    const ta = ref.current;
    if (!ta) return;
    const { selectionStart: s, selectionEnd: e } = ta;
    const sel = value.slice(s, e) || placeholder;
    const next = value.slice(0, s) + before + sel + after + value.slice(e);
    onChange(next);
    requestAnimationFrame(() => { ta.focus(); ta.setSelectionRange(s + before.length, s + before.length + sel.length); });
  }
  function line(prefix: string) {
    const ta = ref.current;
    if (!ta) return;
    const s = value.lastIndexOf('\n', ta.selectionStart - 1) + 1;
    onChange(value.slice(0, s) + prefix + value.slice(s));
  }
  const tools: [string, () => void][] = [
    ['H2', () => line('## ')], ['H3', () => line('### ')], ['Bold', () => wrap('**', '**')], ['Italic', () => wrap('_', '_')],
    ['• List', () => line('- ')], ['1. List', () => line('1. ')], ['Link', () => { const url = prompt('Link address (e.g. /contact or https://…)'); if (url) wrap('[', `](${url})`, 'link text'); }],
    ['Image', () => setImg(true)], ['Quote', () => line('> ')],
  ];
  return (
    <div style={{ border: '1px solid #d5dae8', borderRadius: 10, overflow: 'hidden', background: '#fff' }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, padding: 8, borderBottom: '1px solid var(--line)', background: '#fafbfe' }}>
        <button type="button" className="ibtn" aria-pressed={tab === 'write'} style={tab === 'write' ? { background: 'var(--ink)', color: '#fff' } : undefined} onClick={() => setTab('write')}>Write</button>
        <button type="button" className="ibtn" aria-pressed={tab === 'preview'} style={tab === 'preview' ? { background: 'var(--ink)', color: '#fff' } : undefined} onClick={() => setTab('preview')}>Preview</button>
        <span style={{ width: 1, background: 'var(--line)', margin: '0 4px' }} />
        {tab === 'write' && tools.map(([l, fn]) => <button key={l} type="button" className="ibtn" onClick={fn}>{l}</button>)}
      </div>
      {img && (
        <div style={{ padding: 10, borderBottom: '1px solid var(--line)' }}>
          <MediaPicker value="" onChange={(url) => { if (url) { const ta = ref.current; const pos = ta?.selectionStart ?? value.length; onChange(value.slice(0, pos) + `\n![Describe the image](${url})\n` + value.slice(pos)); } setImg(false); }} />
          <button type="button" className="ibtn" style={{ marginTop: 8 }} onClick={() => setImg(false)}>Cancel</button>
        </div>
      )}
      {tab === 'write'
        ? <textarea ref={ref} className="input" style={{ border: 0, borderRadius: 0, fontFamily: 'ui-monospace, monospace', fontSize: 14, lineHeight: 1.6 }} rows={rows} value={value} onChange={(e) => onChange(e.target.value)} />
        : <div className="prose" style={{ padding: '8px 18px 18px', fontSize: 16, maxHeight: 520, overflow: 'auto' }} dangerouslySetInnerHTML={{ __html: marked.parse(value || '_Nothing to preview yet._', { async: false }) as string }} />}
      <div className="help" style={{ padding: '6px 10px', borderTop: '1px solid var(--line)' }}>Tip: ## for a heading, **bold**, - for bullet points, [text](/link) for links.</div>
    </div>
  );
}
