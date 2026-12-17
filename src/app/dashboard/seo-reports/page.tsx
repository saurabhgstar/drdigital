import Link from 'next/link';
import { requireUser } from '../../../lib/auth';
import { q } from '../../../lib/db';
import { resolveClient } from '../../../lib/portal';
import ClientHeader, { NoClient } from '../../../components/ClientHeader';

export const metadata = { title: 'SEO analyzer reports' };

export default async function SeoReports({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const user = await requireUser();
  const client = await resolveClient(user, (await searchParams).client);
  if (!client) return <NoClient />;
  const rows = await q<any>('SELECT id, host, score, created_at FROM analyses WHERE client_id = $1 ORDER BY created_at DESC', [client.id]);
  return (
    <>
      <ClientHeader client={client} title="SEO analyzer reports" />
      {rows.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>No SEO analyzer reports have been shared with you yet.</p></div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {rows.map((r, i) => {
          const prev = rows[i + 1];
          const d = prev ? r.score - prev.score : null;
          return (
            <div key={r.id} className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '16px 20px' }}>
              <div>
                <b>{r.host}</b> <span className="pill info" style={{ marginLeft: 6 }}>Score {r.score}</span>
                {d !== null && d !== 0 && <span className="small" style={{ marginLeft: 8, fontWeight: 700, color: d > 0 ? 'var(--good)' : 'var(--bad)' }}>{d > 0 ? '+' : ''}{d} vs previous check</span>}
                <div className="muted small" style={{ marginTop: 2 }}>{new Date(r.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}</div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <Link className="btn btn-ghost" href={`/seo-analyzer/report/${r.id}`}>View</Link>
                <a className="btn btn-dark" href={`/api/analyses/${r.id}/pdf`}>PDF</a>
              </div>
            </div>
          );
        })}
      </div>
    </>
  );
}
