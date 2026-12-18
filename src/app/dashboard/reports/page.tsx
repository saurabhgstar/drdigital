import { requireUser } from '../../../lib/auth';
import { METRICS, delta, fileKind, fileSize, fmtNum, getReports, monthLabel, resolveClient } from '../../../lib/portal';
import ClientHeader, { NoClient } from '../../../components/ClientHeader';

export const metadata = { title: 'Reports' };

export default async function Reports({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const user = await requireUser();
  const client = await resolveClient(user, (await searchParams).client);
  if (!client) return <NoClient />;
  const asc = await getReports(client.id);
  const reports = [...asc].reverse();
  return (
    <>
      <ClientHeader client={client} latest={reports[0]} title="Monthly reports" />
      {reports.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>No reports uploaded yet. Your account manager will publish your first report here.</p></div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {reports.map((r, i) => {
          const prev = reports[i + 1];
          const nums = METRICS.filter((m) => r.metrics[m.key] !== undefined);
          return (
            <article key={r.id} className="card" style={{ padding: 0, overflow: 'hidden' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '18px 22px', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <span className="pill info">{monthLabel(r.month)}</span>
                  <h2 style={{ fontSize: 20, marginTop: 8 }}>{r.title || `${monthLabel(r.month)} report`}</h2>
                  <div className="muted small" style={{ marginTop: 2 }}>Published {new Date(r.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}{r.uploader ? ` by ${r.uploader}` : ''}</div>
                </div>
                {r.pdf_path && <a className="btn btn-dark" href={`/api/files/reports/${r.id}`}>Download PDF</a>}
              </div>

              <div style={{ padding: '18px 22px', display: 'grid', gap: 18 }}>
                {nums.length > 0 && (
                  <div className="rep-tiles">
                    {nums.map((m) => {
                      const dl = prev ? delta(prev.metrics[m.key], r.metrics[m.key], m.lowerBetter) : null;
                      return (
                        <div key={m.key} className="rep-tile">
                          <div className="muted small">{m.label}</div>
                          <div className="v">{fmtNum(r.metrics[m.key])}</div>
                          {dl && prev?.metrics[m.key] !== undefined && <div className="note" style={{ color: dl.color, fontWeight: 700 }}>{dl.text} vs {monthLabel(prev.month).split(' ')[0]}</div>}
                        </div>
                      );
                    })}
                  </div>
                )}
                {r.highlights && (
                  <div>
                    <b>Highlights</b>
                    <ul style={{ margin: '8px 0 0', paddingLeft: 20, lineHeight: 1.7 }}>{r.highlights.split('\n').filter((l) => l.trim()).map((l, k) => <li key={k}>{l.replace(/^[-•*]\s*/, '')}</li>)}</ul>
                  </div>
                )}
                {r.pdf_path && (
                  <details open={i === 0}>
                    <summary style={{ cursor: 'pointer', fontWeight: 700 }}>View the report here</summary>
                    <iframe title={`${r.title} PDF`} src={`/api/files/reports/${r.id}?inline=1`} style={{ width: '100%', height: '78vh', border: '1px solid var(--line)', borderRadius: 12, marginTop: 10, background: '#F6F7FB' }} />
                  </details>
                )}
                {r.files.length > 0 && (
                  <div>
                    <b>Files</b>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 10, marginTop: 8 }}>
                      {r.files.map((f) => (
                        <div key={f.id} style={{ border: '1px solid var(--line)', borderRadius: 12, padding: '12px 14px', display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center' }}>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontWeight: 600, overflowWrap: 'anywhere' }}>{f.name}</div>
                            <div className="muted small">{fileKind(f.name)} · {fileSize(f.size)}</div>
                          </div>
                          <div style={{ display: 'flex', gap: 8, flex: 'none' }}>
                            {/^(application\/pdf|image\/)/.test(f.mime) && <a className="small" href={`/api/files/attachments/${f.id}?inline=1`} target="_blank" rel="noreferrer">View</a>}
                            <a className="small" href={`/api/files/attachments/${f.id}`}>Download</a>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {!r.pdf_path && r.files.length === 0 && nums.length === 0 && !r.highlights && <p className="muted" style={{ margin: 0 }}>This report has no files yet.</p>}
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
