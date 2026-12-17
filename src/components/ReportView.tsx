import type { AnalysisResult, Status } from '../lib/analyzer/types';

const tone = (v: number | null) => (v == null ? 'var(--muted)' : v >= 80 ? 'var(--good)' : v >= 60 ? 'var(--mid)' : 'var(--bad)');
const label: Record<Status, string> = { fail: 'Error', warn: 'Warning', pass: 'Passed', info: 'Info' };

export function ScoreRing({ score, size = 170 }: { score: number; size?: number }) {
  const dash = ((score / 100) * 339.3).toFixed(1);
  return (
    <div style={{ position: 'relative', width: size, height: size, margin: '0 auto' }}>
      <svg viewBox="0 0 140 140" width={size} height={size} role="img" aria-label={`Score ${score} out of 100`}>
        <circle cx="70" cy="70" r="54" fill="none" stroke="#e9edf9" strokeWidth="14" />
        <circle cx="70" cy="70" r="54" fill="none" stroke={tone(score)} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${dash} 339.3`} transform="rotate(-90 70 70)" />
      </svg>
      <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ font: '800 46px var(--head)', lineHeight: 1 }}>{score}</span>
        <span className="muted small">out of 100</span>
      </div>
    </div>
  );
}

export default function ReportView({ r }: { r: AnalysisResult }) {
  const issues = r.checks.filter((c) => c.status === 'fail' || c.status === 'warn');
  const passed = r.checks.filter((c) => c.status === 'pass' || c.status === 'info');
  return (
    <>
      <div className="row" style={{ alignItems: 'stretch' }}>
        <div className="card" style={{ flex: '1 1 280px', textAlign: 'center' }}>
          <div className="small" style={{ fontWeight: 700, color: 'var(--blue)', letterSpacing: '.08em', textTransform: 'uppercase' }}>SEO health score</div>
          <div style={{ marginTop: 16 }}><ScoreRing score={r.score} /></div>
          <p className="muted small" style={{ lineHeight: 1.6, margin: '14px 0 0' }}>
            Based only on the <b style={{ color: 'var(--ink)' }}>{r.counts.pass + r.counts.warn + r.counts.fail} checks</b> we ran: {r.counts.pass} passed, {r.counts.warn} warnings, {r.counts.fail} errors.
          </p>
        </div>
        <div className="card" style={{ flex: '2 1 520px' }}>
          <h2 style={{ fontSize: 20 }}>Summary</h2>
          <p style={{ lineHeight: 1.65, color: '#2e3653', margin: '8px 0 18px' }}>{r.summary}</p>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '18px 26px' }}>
            {r.categoryScores.map((c) => (
              <div key={c.category}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span style={{ fontWeight: 600 }}>{c.label}</span><b style={{ color: tone(c.score) }}>{c.score ?? 'n/a'}</b></div>
                <div style={{ height: 10, background: '#e9edf9', borderRadius: 999, marginTop: 8, overflow: 'hidden' }}><div style={{ height: '100%', width: `${c.score ?? 0}%`, background: tone(c.score) }} /></div>
                <div className="muted" style={{ fontSize: 12, marginTop: 6 }}>{c.score == null ? 'Not measured' : `${c.errors} error${c.errors === 1 ? '' : 's'}, ${c.warnings} warning${c.warnings === 1 ? '' : 's'}`}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginTop: 18 }}>
        {r.metrics.map((m) => (
          <div key={m.label} className="card" style={{ padding: 18 }}>
            <div className="muted small">{m.label}</div>
            <div style={{ font: '800 26px var(--head)', marginTop: 6 }}>{m.value}</div>
            <div className="muted" style={{ fontSize: 11, marginTop: 8, borderTop: '1px solid #eef0f6', paddingTop: 8 }}>Source: {m.source}</div>
          </div>
        ))}
      </div>
      {r.pagespeed.error && <p className="muted small" style={{ marginTop: 10 }}>Google PageSpeed data was not available for this check ({r.pagespeed.error}). Speed scores are left out rather than estimated.</p>}

      <div className="row" style={{ marginTop: 18, alignItems: 'flex-start' }}>
        <div className="card" style={{ flex: '2 1 600px', minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
            <h2 style={{ fontSize: 20 }}>Issues found</h2>
            <div style={{ display: 'flex', gap: 8 }}><span className="pill fail">{r.counts.fail} errors</span><span className="pill warn">{r.counts.warn} warnings</span><span className="pill pass">{r.counts.pass} passed</span></div>
          </div>
          {issues.length === 0 && <p className="ok-box" style={{ marginTop: 16 }}>No errors or warnings. Excellent work.</p>}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginTop: 18 }}>
            {issues.map((c) => (
              <div key={c.id} style={{ border: '1px solid var(--line)', borderRadius: 14, padding: '15px 17px' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span className={`pill ${c.status}`} style={{ flex: 'none' }}>{label[c.status]}</span>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 700 }}>{c.title}</div>
                    <div className="muted small" style={{ marginTop: 6, lineHeight: 1.55, overflowWrap: 'anywhere' }}><b style={{ color: 'var(--ink)' }}>What we found:</b> {c.found}</div>
                    <div className="muted small" style={{ marginTop: 4, lineHeight: 1.55 }}><b style={{ color: 'var(--ink)' }}>Why it matters:</b> {c.why}</div>
                    <div className="muted small" style={{ marginTop: 4, lineHeight: 1.55 }}><b style={{ color: 'var(--ink)' }}>How to fix:</b> {c.fix}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <details style={{ marginTop: 18 }}>
            <summary style={{ cursor: 'pointer', fontWeight: 700 }}>What is already working ({passed.length})</summary>
            <ul style={{ margin: '10px 0 0', paddingLeft: 20, lineHeight: 1.8, fontSize: 14 }}>
              {passed.map((c) => <li key={c.id}><span className={`pill ${c.status}`} style={{ marginRight: 8 }}>{label[c.status]}</span>{c.title} <span className="muted">— {c.found}</span></li>)}
            </ul>
          </details>
        </div>

        <div style={{ flex: '1 1 320px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
          {r.quickWins.length > 0 && (
            <div className="card" style={{ background: 'var(--ink)', color: '#fff', border: 0 }}>
              <h2 style={{ fontSize: 20 }}>Your top {r.quickWins.length} quick wins</h2>
              <ol style={{ margin: '14px 0 0', paddingLeft: 20, fontSize: 14.5, lineHeight: 1.6, color: '#dce3fa' }}>
                {r.quickWins.map((q, i) => <li key={i} style={{ marginBottom: 10 }}><b style={{ color: '#fff' }}>{q.title}.</b> {q.detail}</li>)}
              </ol>
            </div>
          )}
          <div className="card">
            <b>How we keep this report honest</b>
            <p className="muted small" style={{ lineHeight: 1.6, margin: '8px 0 0' }}>We only show what we measured or what a named data source reports. We never invent traffic forecasts or promise rankings. Every number shows its source.</p>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8, alignItems: 'baseline' }}>
          <h2 style={{ fontSize: 20 }}>Backlinks &amp; ranking keywords</h2>
          {r.backlinks.connected && !r.backlinks.error && <span className="muted small">Source: DataForSEO, Google {r.backlinks.locationName}</span>}
        </div>
        {!r.backlinks.connected && <p className="muted" style={{ margin: '10px 0 0', lineHeight: 1.6 }}>Backlink and keyword data is not part of this free check. Ask us for a full report with backlinks, competitors and keyword rankings.</p>}
        {r.backlinks.error && <p className="muted" style={{ margin: '10px 0 0' }}>Backlink data could not be loaded right now, so it is left out rather than estimated.</p>}
        {r.backlinks.keywords && r.backlinks.keywords.length > 0 && (
          <div className="scroll-x" style={{ marginTop: 14 }}>
            <table className="t" style={{ minWidth: 600 }}>
              <thead><tr><th>Keyword</th><th className="r">Position</th><th className="r">Searches / mo</th><th>Ranking URL</th></tr></thead>
              <tbody>{r.backlinks.keywords.map((k, i) => <tr key={i}><td style={{ fontWeight: 600 }}>{k.keyword}</td><td className="r">{k.position}</td><td className="r">{k.searchVolume?.toLocaleString('en-US') ?? '–'}</td><td style={{ color: 'var(--blue)', overflowWrap: 'anywhere' }}>{k.url}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}
