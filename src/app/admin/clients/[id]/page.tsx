import Link from 'next/link';
import { notFound } from 'next/navigation';
import { q, one } from '../../../../lib/db';
import { requireUser } from '../../../../lib/auth';
import { METRICS, getReports, monthLabel } from '../../../../lib/portal';
import Flash from '../../../../components/Flash';
import { addUser, deleteClient, deleteReport, deleteUser, uploadReport } from '../../actions';

export const metadata = { title: 'Client' };

export default async function ClientAdmin({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ ok?: string; err?: string }> }) {
  const me = await requireUser(['admin', 'staff']);
  const { id } = await params;
  const sp = await searchParams;
  const client = await one<any>('SELECT * FROM clients WHERE id = $1', [id]);
  if (!client) notFound();
  const users = await q<any>("SELECT id, email, name FROM users WHERE client_id = $1 AND role = 'client' ORDER BY created_at", [id]);
  const reports = (await getReports(id)).reverse();
  const counts = await q<any>('SELECT report_id, COUNT(*)::int AS n FROM rankings WHERE report_id IN (SELECT id FROM monthly_reports WHERE client_id = $1) GROUP BY report_id', [id]);
  const kwCount = new Map(counts.map((c) => [c.report_id, c.n]));
  const latest = reports[0];
  const nextMonth = new Date().toISOString().slice(0, 7);

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 12, alignItems: 'center', marginBottom: 18 }}>
        <div>
          <Link href="/admin" className="small">← All clients</Link>
          <h1 style={{ fontSize: 28, marginTop: 6 }}>{client.name}</h1>
          <a href={client.website} className="muted small" target="_blank" rel="noreferrer">{client.website}</a>
        </div>
        <div style={{ display: 'flex', gap: 10 }}>
          <Link className="btn btn-ghost" href={`/dashboard?client=${id}`}>View client dashboard</Link>
          <Link className="btn btn-dark" href="/seo-analyzer">Run SEO Analyzer</Link>
        </div>
      </div>
      <Flash ok={sp.ok} err={sp.err} />

      <div className="row" style={{ alignItems: 'flex-start' }}>
        <form action={uploadReport} className="card" style={{ flex: '1 1 460px', minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14 }}>
          <input type="hidden" name="clientId" value={id} />
          <b style={{ gridColumn: '1 / -1', fontSize: 18 }}>Upload monthly report</b>
          <label className="field">Report month<input className="input" type="month" name="month" required defaultValue={nextMonth} /></label>
          <label className="field">Title (optional)<input className="input" name="title" placeholder="e.g. December SEO report" maxLength={120} /></label>
          <label className="field" style={{ gridColumn: '1 / -1' }}>Report PDF<input className="input" type="file" name="pdf" accept="application/pdf" /></label>
          <div className="small" style={{ gridColumn: '1 / -1', fontWeight: 700 }}>Key numbers (used for the client&apos;s charts and comparisons — leave blank if not tracked)</div>
          {METRICS.map((m) => (
            <label key={m.key} className="field" style={{ fontSize: 12 }}>{m.label}
              <input className="input" name={m.key} inputMode="decimal" placeholder={latest?.metrics[m.key] !== undefined ? `Last: ${latest.metrics[m.key]}` : ''} />
            </label>
          ))}
          <label className="field" style={{ gridColumn: '1 / -1' }}>Keyword rankings (CSV)
            <input className="input" type="file" name="rankings" accept=".csv,text/csv" />
            <span className="muted" style={{ fontWeight: 400, fontSize: 12 }}>Columns: keyword, position, search_volume, url. Exports from Ahrefs, Semrush or Search Console work if you rename the columns. <a href="/rankings-template.csv" download>Download template</a></span>
          </label>
          <label className="field" style={{ gridColumn: '1 / -1' }}>Highlights for the client
            <textarea className="input" name="highlights" rows={4} maxLength={3000} placeholder={'13 more keywords reached page 1.\nMobile PageSpeed improved from 51 to 72.'} />
          </label>
          <button className="btn btn-red" type="submit" style={{ gridColumn: '1 / -1' }}>Upload &amp; publish to client</button>
          <p className="muted small" style={{ gridColumn: '1 / -1', margin: 0 }}>Uploading again for the same month updates that report.</p>
        </form>

        <div style={{ flex: '1 1 340px', minWidth: 0, display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div className="card">
            <b style={{ fontSize: 18 }}>Reports ({reports.length})</b>
            {reports.length === 0 && <p className="muted small">No reports yet.</p>}
            {reports.map((r) => (
              <div key={r.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, alignItems: 'center', padding: '12px 0', borderBottom: '1px solid #f0f2f8' }}>
                <div style={{ minWidth: 0 }}>
                  <b>{monthLabel(r.month)}</b>
                  <div className="muted small">{r.pdf_path ? 'PDF' : 'No PDF'} · {Object.keys(r.metrics).length} numbers · {kwCount.get(r.id) ?? 0} keywords</div>
                </div>
                <div style={{ display: 'flex', gap: 10, alignItems: 'center', flex: 'none' }}>
                  {r.pdf_path && <a className="small" href={`/api/files/reports/${r.id}`}>PDF</a>}
                  <form action={deleteReport}><input type="hidden" name="id" value={r.id} /><button className="small" style={{ background: 'none', border: 0, color: 'var(--bad)', cursor: 'pointer', padding: 0 }}>Delete</button></form>
                </div>
              </div>
            ))}
          </div>

          <div className="card">
            <b style={{ fontSize: 18 }}>Client logins</b>
            {users.map((u) => (
              <div key={u.id} style={{ display: 'flex', justifyContent: 'space-between', gap: 10, padding: '10px 0', borderBottom: '1px solid #f0f2f8' }}>
                <div style={{ minWidth: 0 }}><b>{u.name}</b><div className="muted small" style={{ overflowWrap: 'anywhere' }}>{u.email}</div></div>
                <form action={deleteUser}><input type="hidden" name="id" value={u.id} /><input type="hidden" name="back" value={`/admin/clients/${id}`} /><button className="small" style={{ background: 'none', border: 0, color: 'var(--bad)', cursor: 'pointer' }}>Remove</button></form>
              </div>
            ))}
            <form action={addUser} style={{ display: 'grid', gap: 10, marginTop: 12 }}>
              <input type="hidden" name="role" value="client" /><input type="hidden" name="clientId" value={id} />
              <label className="field">Name<input className="input" name="name" required maxLength={80} /></label>
              <label className="field">Email<input className="input" type="email" name="email" required maxLength={120} /></label>
              <label className="field">Temporary password<input className="input" name="password" required minLength={8} autoComplete="new-password" /></label>
              <button className="btn btn-dark" type="submit">Add login</button>
            </form>
          </div>

          {me.role === 'admin' && (
            <form action={deleteClient} className="card">
              <input type="hidden" name="id" value={id} />
              <b>Danger zone</b>
              <p className="muted small">Deletes this client, all their reports, rankings and logins. This cannot be undone.</p>
              <button className="btn" style={{ background: '#fde8e9', color: 'var(--bad)' }} type="submit">Delete client</button>
            </form>
          )}
        </div>
      </div>
    </>
  );
}
