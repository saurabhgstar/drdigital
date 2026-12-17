import type { Metadata } from 'next';
import { requireUser } from '../../lib/auth';
import { METRICS, delta, fmtNum, getReports, monthLabel, resolveClient } from '../../lib/portal';
import ClientHeader, { NoClient } from '../../components/ClientHeader';
import TrendChart from '../../components/TrendChart';

export const metadata: Metadata = { title: 'Dashboard' };

export default async function Overview({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const user = await requireUser();
  const client = await resolveClient(user, (await searchParams).client);
  if (!client) return <NoClient />;
  const reports = await getReports(client.id);
  const latest = reports.at(-1);
  const prev = reports.at(-2);

  if (!latest) {
    return (
      <>
        <ClientHeader client={client} />
        <div className="card"><h2 style={{ fontSize: 20 }}>Your first report is on its way</h2><p className="muted">Your account manager will upload your first monthly report here. You will be able to see results, rankings and comparisons as soon as it arrives.</p></div>
      </>
    );
  }

  const chartData = reports.map((r) => ({ label: monthLabel(r.month).replace(/ (\d{4})$/, " '$1").replace("'20", "'"), ...r.metrics }));
  const kpis = METRICS.filter((m) => latest.metrics[m.key] !== undefined);

  return (
    <>
      <ClientHeader client={client} latest={latest} />
      {kpis.length > 0 && (
        <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14 }}>
          {kpis.map((m) => {
            const d = prev ? delta(prev.metrics[m.key], latest.metrics[m.key], m.lowerBetter) : null;
            return (
              <div key={m.key} className="card" style={{ padding: 18 }}>
                <div className="muted small">{m.label}</div>
                <div style={{ font: '800 28px var(--head)', marginTop: 6 }}>{fmtNum(latest.metrics[m.key])}</div>
                <div className="small" style={{ marginTop: 4, fontWeight: 700, color: d?.color ?? 'var(--muted)' }}>
                  {d ? <>{d.text} <span style={{ fontWeight: 400, color: 'var(--muted)' }}>vs {monthLabel(prev!.month).split(' ')[0]}</span></> : <span style={{ fontWeight: 400 }}>No earlier month to compare</span>}
                </div>
              </div>
            );
          })}
        </div>
      )}
      <div className="row" style={{ marginTop: 18, alignItems: 'stretch' }}>
        <div className="card" style={{ flex: '2 1 480px', minWidth: 0 }}>
          <TrendChart data={chartData} metrics={METRICS.map((m) => ({ ...m }))} />
        </div>
        <div className="card" style={{ flex: '1 1 280px' }}>
          <b style={{ fontSize: 17 }}>{monthLabel(latest.month)} highlights</b>
          {latest.highlights ? <p style={{ whiteSpace: 'pre-line', lineHeight: 1.65, color: '#2e3653' }}>{latest.highlights}</p> : <p className="muted">No highlights added for this month.</p>}
          {latest.pdf_path && <a className="btn btn-dark" style={{ width: '100%' }} href={`/api/files/reports/${latest.id}`}>Download {monthLabel(latest.month)} report (PDF)</a>}
        </div>
      </div>
      <p className="muted small" style={{ marginTop: 16 }}>All figures come from the monthly reports uploaded by your account manager.</p>
    </>
  );
}
