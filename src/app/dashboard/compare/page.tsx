import { requireUser } from '../../../lib/auth';
import { q } from '../../../lib/db';
import { METRICS, delta, fmtNum, getReports, monthLabel, resolveClient } from '../../../lib/portal';
import ClientHeader, { NoClient } from '../../../components/ClientHeader';

export const metadata = { title: 'Compare reports' };

export default async function Compare({ searchParams }: { searchParams: Promise<{ client?: string; a?: string; b?: string }> }) {
  const sp = await searchParams;
  const user = await requireUser();
  const client = await resolveClient(user, sp.client);
  if (!client) return <NoClient />;
  const reports = await getReports(client.id);
  if (reports.length < 2) {
    return (
      <>
        <ClientHeader client={client} latest={reports.at(-1)} title="Compare reports" />
        <div className="card"><p className="muted" style={{ margin: 0 }}>Comparison needs at least two monthly reports. It will be available after your next report.</p></div>
      </>
    );
  }
  const A = reports.find((r) => r.id === sp.a) ?? reports.at(-2)!;
  const B = reports.find((r) => r.id === sp.b) ?? reports.at(-1)!;
  const [ra, rb] = await Promise.all([
    q<any>('SELECT keyword, position FROM rankings WHERE report_id = $1', [A.id]),
    q<any>('SELECT keyword, position FROM rankings WHERE report_id = $1', [B.id]),
  ]);
  const mapA = new Map(ra.map((r) => [String(r.keyword).toLowerCase(), r]));
  const moves = rb
    .map((r) => ({ keyword: r.keyword, b: r.position as number | null, a: (mapA.get(String(r.keyword).toLowerCase())?.position ?? null) as number | null }))
    .filter((m) => m.a && m.b && m.a !== m.b)
    .map((m) => ({ ...m, d: (m.a as number) - (m.b as number) }))
    .sort((x, y) => y.d - x.d);

  return (
    <>
      <ClientHeader client={client} latest={reports.at(-1)} title="Compare reports" />
      <form className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'flex-end' }}>
        {sp.client && <input type="hidden" name="client" value={sp.client} />}
        <label className="field">From
          <select className="input" name="a" defaultValue={A.id}>{reports.map((r) => <option key={r.id} value={r.id}>{monthLabel(r.month)}</option>)}</select>
        </label>
        <label className="field">To
          <select className="input" name="b" defaultValue={B.id}>{reports.map((r) => <option key={r.id} value={r.id}>{monthLabel(r.month)}</option>)}</select>
        </label>
        <button className="btn btn-dark" type="submit">Compare</button>
      </form>

      <div className="card" style={{ marginTop: 18 }}>
        <b style={{ fontSize: 17 }}>{monthLabel(A.month)} vs {monthLabel(B.month)}</b>
        <div className="scroll-x" style={{ marginTop: 12 }}>
          <table className="t" style={{ minWidth: 520 }}>
            <thead><tr><th>Metric</th><th className="r">{monthLabel(A.month)}</th><th className="r">{monthLabel(B.month)}</th><th className="r">Change</th></tr></thead>
            <tbody>
              {METRICS.map((m) => {
                const d = delta(A.metrics[m.key], B.metrics[m.key], m.lowerBetter);
                return (
                  <tr key={m.key}>
                    <td style={{ fontWeight: 600 }}>{m.label}</td>
                    <td className="r">{fmtNum(A.metrics[m.key])}</td>
                    <td className="r">{fmtNum(B.metrics[m.key])}</td>
                    <td className="r" style={{ fontWeight: 700, color: d?.color ?? 'var(--muted)' }}>{d?.text ?? 'Not reported'}</td>
                  </tr>
                );
              })}
              <tr><td style={{ fontWeight: 600 }}>Tracked keywords in top 10</td><td className="r">{ra.filter((r) => r.position && r.position <= 10).length}</td><td className="r">{rb.filter((r) => r.position && r.position <= 10).length}</td><td className="r muted">From uploaded rankings</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      {moves.length > 0 && (
        <div className="row" style={{ marginTop: 18, alignItems: 'flex-start' }}>
          {[['Biggest gains', moves.filter((m) => m.d > 0).slice(0, 10), 'var(--good)'], ['Keywords that dropped', moves.filter((m) => m.d < 0).reverse().slice(0, 10), 'var(--bad)']].map(([title, list, color]) => (
            <div key={title as string} className="card" style={{ flex: '1 1 360px' }}>
              <b>{title as string}</b>
              {(list as any[]).length === 0 ? <p className="muted small">None.</p> : (
                <table className="t" style={{ marginTop: 8 }}><tbody>{(list as any[]).map((m) => <tr key={m.keyword}><td>{m.keyword}</td><td className="r muted">#{m.a} → #{m.b}</td><td className="r" style={{ color: color as string, fontWeight: 700 }}>{m.d > 0 ? '▲' : '▼'} {Math.abs(m.d)}</td></tr>)}</tbody></table>
              )}
            </div>
          ))}
        </div>
      )}
    </>
  );
}
