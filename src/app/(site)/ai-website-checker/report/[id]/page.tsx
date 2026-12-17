import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { one } from '../../../../../lib/db';
import { getUser, isTeam } from '../../../../../lib/auth';
import type { AnalysisResult } from '../../../../../lib/analyzer/types';
import { areaResults, fixFirst, tone } from '../../../../../lib/analyzer/areas';
import { submitLead } from '../../../seo-analyzer/report/[id]/actions';

export const metadata: Metadata = { title: 'Website health report', robots: { index: false } };

export default async function AiReport({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ lead?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const row = await one<any>('SELECT * FROM analyses WHERE id = $1', [id]);
  if (!row) notFound();
  const user = await getUser();
  if (user?.role === 'client' && row.client_id && row.client_id !== user.clientId) notFound();
  const r: AnalysisResult = typeof row.data === 'string' ? JSON.parse(row.data) : row.data;
  const areas = areaResults(r);
  const issues = fixFirst(r);
  const overall = tone(r.score);
  const dash = ((r.score / 100) * 339.3).toFixed(1);
  const problemCount = r.counts.fail + r.counts.warn;
  const notMeasured = areas.filter((a) => a.score === null);

  return (
    <div style={{ background: 'var(--bg)', minHeight: '80vh' }}>
      <div className="container" style={{ padding: '32px 24px 80px', maxWidth: 1120 }}>
        <div className="card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
          <div>
            <span className="eyebrow">AI Website Checker</span>
            <h1 style={{ fontSize: 26, marginTop: 6, overflowWrap: 'anywhere' }}>Report ready for {r.host}</h1>
            <div className="muted small" style={{ marginTop: 4 }}>Checked {new Date(r.checkedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' })} · {r.finalUrl}</div>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
            <a className="btn btn-dark" href={`/api/analyses/${id}/pdf`}>Download PDF</a>
            <a className="btn btn-ghost" href="/ai-website-checker">Check another website</a>
          </div>
        </div>

        <div className="row" style={{ marginTop: 18, alignItems: 'stretch' }}>
          <div className="card" style={{ flex: '1 1 300px', textAlign: 'center' }}>
            <div className="eyebrow">Overall health score</div>
            <div style={{ position: 'relative', width: 190, height: 190, margin: '16px auto 0' }}>
              <svg viewBox="0 0 140 140" width="190" height="190" role="img" aria-label={`Score ${r.score} out of 100`}>
                <circle cx="70" cy="70" r="54" fill="none" stroke="#e9edf9" strokeWidth="14" />
                <circle cx="70" cy="70" r="54" fill="none" stroke={overall.color} strokeWidth="14" strokeLinecap="round" strokeDasharray={`${dash} 339.3`} transform="rotate(-90 70 70)" />
              </svg>
              <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ font: '800 52px var(--head)', lineHeight: 1 }}>{r.score}</span>
                <span className="muted small">out of 100</span>
              </div>
            </div>
            <span className="pill" style={{ background: overall.bg, color: overall.color, marginTop: 12 }}>{overall.label}</span>
            <p style={{ lineHeight: 1.6, margin: '14px 0 0' }}>
              We found <b>{problemCount} {problemCount === 1 ? 'issue' : 'issues'}</b> that could be costing you traffic and leads.
            </p>
          </div>

          <div className="card" style={{ flex: '2 1 480px' }}>
            <h2 style={{ fontSize: 22 }}>Score by category</h2>
            <div style={{ display: 'grid', gap: 16, marginTop: 16 }}>
              {areas.map((a) => (
                <div key={a.id}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 10 }}>
                    <span><b>{a.name}</b> <span className="muted small">· {a.note}</span></span>
                    <b style={{ color: a.color, whiteSpace: 'nowrap' }}>{a.score === null ? 'Not measured' : a.score}</b>
                  </div>
                  <div style={{ height: 10, background: '#E9EDF9', borderRadius: 999, marginTop: 6, overflow: 'hidden' }}>
                    <div style={{ height: '100%', width: `${a.score ?? 0}%`, background: a.color, borderRadius: 999 }} />
                  </div>
                  <div className="muted small" style={{ marginTop: 4 }}>
                    {a.score === null ? 'Needs Google PageSpeed data, which was not available for this check.' : `${a.passed} passed · ${a.warnings} ${a.warnings === 1 ? 'warning' : 'warnings'} · ${a.errors} ${a.errors === 1 ? 'error' : 'errors'}`}
                  </div>
                </div>
              ))}
            </div>
            {notMeasured.length > 0 && (
              <p className="muted small" style={{ marginTop: 14, lineHeight: 1.6 }}>
                {notMeasured.map((a) => a.name).join(' and ')} {notMeasured.length === 1 ? 'is' : 'are'} left out of the score rather than estimated.
              </p>
            )}
          </div>
        </div>

        <div className="card" style={{ marginTop: 18 }}>
          <h2 style={{ fontSize: 22 }}>What to fix first</h2>
          {issues.length === 0 ? <p className="ok-box" style={{ marginTop: 12 }}>No issues found in the checks we ran. Great work!</p> : (
            <div style={{ display: 'grid', gap: 12, marginTop: 14 }}>
              {issues.map((c, i) => (
                <div key={c.id} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', border: '1px solid var(--line)', borderRadius: 14, padding: 16 }}>
                  <span style={{ font: '800 18px var(--head)', color: 'var(--muted)', minWidth: 22 }}>{i + 1}</span>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
                      <b>{c.title}</b>
                      <span className="pill" style={c.severity === 'High' ? { background: '#FDE8E9', color: '#C41A20' } : { background: '#FDF1DC', color: '#9A5B00' }}>{c.severity}</span>
                      <span className="pill info">{c.area}</span>
                    </div>
                    <p className="muted" style={{ margin: '6px 0 0', lineHeight: 1.55 }}>{c.why}</p>
                    <p style={{ margin: '6px 0 0', lineHeight: 1.55 }}><b>Fix:</b> {c.fix}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <p className="small" style={{ marginTop: 16 }}><a href={`/seo-analyzer/report/${id}`}>See the full technical report with every check →</a></p>
        </div>

        {!isTeam(user) && (
          <div className="card" style={{ marginTop: 18, background: 'var(--ink)', color: '#fff', border: 0 }}>
            <div className="row" style={{ alignItems: 'center' }}>
              <div style={{ flex: '1 1 340px' }}>
                <h2 style={{ fontSize: 26 }}>Get the full report and a free fix plan</h2>
                <p style={{ color: '#b6bfdc', lineHeight: 1.6 }}>A certified strategist will review your results and send a detailed analysis report within 24 hours. Free, no obligation.</p>
                <a href="/contact" style={{ color: '#fff', fontWeight: 600 }}>Or book a free strategy call →</a>
              </div>
              {sp.lead ? (
                <p className="ok-box" style={{ flex: '1 1 340px' }}>✓ Thanks! A strategist will send your detailed analysis report within 24 hours.</p>
              ) : (
                <form action={submitLead} style={{ flex: '1 1 340px', display: 'grid', gap: 10 }}>
                  <input type="hidden" name="id" value={id} />
                  <input type="hidden" name="from" value="ai" />
                  <label className="field" style={{ color: '#dce3fa' }}>Your name<input className="input" name="name" required maxLength={80} /></label>
                  <label className="field" style={{ color: '#dce3fa' }}>Work email<input className="input" type="email" name="email" required maxLength={120} /></label>
                  <label className="field" style={{ color: '#dce3fa' }}>Phone (optional)<input className="input" type="tel" name="phone" maxLength={30} /></label>
                  <button className="btn btn-red" type="submit">Email me the full report</button>
                </form>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
