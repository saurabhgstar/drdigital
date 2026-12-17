import { requireUser } from '../../../lib/auth';
import { q } from '../../../lib/db';
import { getReports, monthLabel, resolveClient } from '../../../lib/portal';
import ClientHeader, { NoClient } from '../../../components/ClientHeader';

export const metadata = { title: 'Rankings' };

export default async function Rankings({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const user = await requireUser();
  const client = await resolveClient(user, (await searchParams).client);
  if (!client) return <NoClient />;
  const reports = await getReports(client.id);
  const latest = reports.at(-1);
  const prev = reports.at(-2);
  const now = latest ? await q<any>('SELECT keyword, position, search_volume, url FROM rankings WHERE report_id = $1 ORDER BY position NULLS LAST, keyword', [latest.id]) : [];
  const before = prev ? await q<any>('SELECT keyword, position FROM rankings WHERE report_id = $1', [prev.id]) : [];
  const prevMap = new Map(before.map((r) => [String(r.keyword).toLowerCase(), r.position as number | null]));
  const top3 = now.filter((r) => r.position && r.position <= 3).length;
  const top10 = now.filter((r) => r.position && r.position <= 10).length;
  const improved = now.filter((r) => { const p = prevMap.get(String(r.keyword).toLowerCase()); return p && r.position && r.position < p; }).length;

  return (
    <>
      <ClientHeader client={client} latest={latest} title="Keyword rankings" />
      {!latest || now.length === 0 ? (
        <div className="card"><p className="muted" style={{ margin: 0 }}>Keyword rankings will appear here once your account manager uploads them with a monthly report.</p></div>
      ) : (
        <>
          <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 18 }}>
            {[['Tracked keywords', now.length], ['In top 3', top3], ['In top 10', top10], ['Improved since last month', prev ? improved : '–']].map(([l, v]) => (
              <div key={String(l)} className="card" style={{ padding: 18 }}><div className="muted small">{l}</div><div style={{ font: '800 28px var(--head)', marginTop: 6 }}>{v}</div></div>
            ))}
          </div>
          <div className="card">
            <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
              <b style={{ fontSize: 17 }}>Rankings in {monthLabel(latest.month)}</b>
              {prev && <span className="muted small">Change vs {monthLabel(prev.month)}</span>}
            </div>
            <div className="scroll-x" style={{ marginTop: 12 }}>
              <table className="t" style={{ minWidth: 640 }}>
                <thead><tr><th>Keyword</th><th className="r">Now</th><th className="r">Last month</th><th className="r">Change</th><th className="r">Searches / mo</th><th>URL</th></tr></thead>
                <tbody>
                  {now.map((r, i) => {
                    const p = prevMap.get(String(r.keyword).toLowerCase());
                    const d = p && r.position ? p - r.position : null;
                    return (
                      <tr key={i}>
                        <td style={{ fontWeight: 600 }}>{r.keyword}</td>
                        <td className="r" style={{ fontWeight: 700 }}>{r.position ?? 'Not ranking'}</td>
                        <td className="r">{p ?? (prev ? 'New' : '–')}</td>
                        <td className="r" style={{ fontWeight: 700, color: d == null || d === 0 ? 'var(--muted)' : d > 0 ? 'var(--good)' : 'var(--bad)' }}>{d == null ? '–' : d === 0 ? '0' : `${d > 0 ? '▲' : '▼'} ${Math.abs(d)}`}</td>
                        <td className="r">{r.search_volume?.toLocaleString('en-US') ?? '–'}</td>
                        <td style={{ color: 'var(--blue)', overflowWrap: 'anywhere' }}>{r.url}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}
