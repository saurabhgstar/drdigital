import { requireUser } from '../../../lib/auth';
import { getReports, monthLabel, resolveClient } from '../../../lib/portal';
import ClientHeader, { NoClient } from '../../../components/ClientHeader';

export const metadata = { title: 'Reports' };

export default async function Reports({ searchParams }: { searchParams: Promise<{ client?: string }> }) {
  const user = await requireUser();
  const client = await resolveClient(user, (await searchParams).client);
  if (!client) return <NoClient />;
  const reports = (await getReports(client.id)).reverse();
  return (
    <>
      <ClientHeader client={client} latest={reports[0]} title="Monthly reports" />
      {reports.length === 0 && <div className="card"><p className="muted" style={{ margin: 0 }}>No reports uploaded yet.</p></div>}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        {reports.map((r) => (
          <div key={r.id} className="card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, padding: '16px 20px' }}>
            <div>
              <b>{r.title || `${monthLabel(r.month)} report`}</b>
              <div className="muted small" style={{ marginTop: 2 }}>{monthLabel(r.month)}{r.uploader ? ` · uploaded by ${r.uploader}` : ''} · {new Date(r.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}</div>
            </div>
            {r.pdf_path ? <a className="btn btn-ghost" href={`/api/files/reports/${r.id}`}>Download PDF</a> : <span className="muted small">Numbers only (no PDF)</span>}
          </div>
        ))}
      </div>
    </>
  );
}
