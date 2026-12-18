'use client';
import { useMemo, useState } from 'react';

export interface IssueRow { id: string; title: string; status: 'pass' | 'warn' | 'fail' | 'info'; found: string; why: string; fix: string; area: string; weight: number }

const LABEL = { fail: 'Error', warn: 'Warning', pass: 'Passed', info: 'Notice' } as const;
const COLOR = { fail: '#C41A20', warn: '#9A5B00', pass: '#1A7F45', info: '#3952A5' } as const;
const BG = { fail: '#FDE8E9', warn: '#FDF1DC', pass: '#E3F5EA', info: '#E9EDF9' } as const;
const ICON = { fail: '✕', warn: '!', pass: '✓', info: 'i' } as const;

export default function IssuesExplorer({ rows, areas }: { rows: IssueRow[]; areas: string[] }) {
  const [tab, setTab] = useState<'issues' | 'fail' | 'warn' | 'pass' | 'all'>('issues');
  const [area, setArea] = useState('All');
  const [open, setOpen] = useState<string | null>(null);
  const counts = useMemo(() => ({
    issues: rows.filter((r) => r.status === 'fail' || r.status === 'warn').length,
    fail: rows.filter((r) => r.status === 'fail').length,
    warn: rows.filter((r) => r.status === 'warn').length,
    pass: rows.filter((r) => r.status === 'pass' || r.status === 'info').length,
    all: rows.length,
  }), [rows]);
  const list = rows.filter((r) =>
    (tab === 'all' || (tab === 'issues' ? r.status === 'fail' || r.status === 'warn' : tab === 'pass' ? r.status === 'pass' || r.status === 'info' : r.status === tab)) &&
    (area === 'All' || r.area === area));
  const tabs: [typeof tab, string][] = [['issues', 'All issues'], ['fail', 'Errors'], ['warn', 'Warnings'], ['pass', 'Passed'], ['all', 'All checks']];

  return (
    <div>
      <div className="rep-tabs" role="tablist" aria-label="Filter checks by result">
        {tabs.map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={tab === k} className={tab === k ? 'on' : ''} onClick={() => setTab(k)}>
            {l} <span className="n">{counts[k]}</span>
          </button>
        ))}
      </div>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, margin: '12px 0 4px' }} aria-label="Filter by area">
        {['All', ...areas].map((a) => (
          <button key={a} type="button" className={`chip-btn${area === a ? ' on' : ''}`} onClick={() => setArea(a)} aria-pressed={area === a}>{a}</button>
        ))}
      </div>
      <div className="rep-table" role="table" aria-label="Checks">
        <div className="rep-tr head" role="row"><span role="columnheader">Check</span><span role="columnheader">Area</span><span role="columnheader">Priority</span></div>
        {list.length === 0 && <div className="muted" style={{ padding: 18 }}>Nothing here. {tab !== 'pass' && 'Great work!'}</div>}
        {list.map((r) => {
          const isOpen = open === r.id;
          const prio = r.status === 'fail' || (r.status === 'warn' && r.weight >= 4) ? 'High' : r.status === 'warn' ? (r.weight >= 2 ? 'Medium' : 'Low') : '—';
          return (
            <div key={r.id} className={`rep-row${isOpen ? ' open' : ''}`} role="row">
              <button type="button" className="rep-tr" onClick={() => setOpen(isOpen ? null : r.id)} aria-expanded={isOpen}>
                <span role="cell" style={{ display: 'flex', gap: 10, alignItems: 'center', minWidth: 0 }}>
                  <span aria-label={LABEL[r.status]} title={LABEL[r.status]} style={{ flex: 'none', width: 22, height: 22, borderRadius: '50%', background: BG[r.status], color: COLOR[r.status], display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 12 }}>{ICON[r.status]}</span>
                  <span style={{ fontWeight: 600, textAlign: 'left' }}>{r.title}</span>
                </span>
                <span role="cell" className="muted small">{r.area}</span>
                <span role="cell" className="small" style={{ fontWeight: 700, color: prio === 'High' ? '#C41A20' : prio === 'Medium' ? '#9A5B00' : 'var(--muted)' }}>{prio}</span>
              </button>
              {isOpen && (
                <div className="rep-detail">
                  <p><b>What we found:</b> {r.found}</p>
                  <p><b>Why it matters:</b> {r.why}</p>
                  <p><b>How to fix:</b> {r.fix}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
