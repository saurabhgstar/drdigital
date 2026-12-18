import Link from 'next/link';
import { q } from '../../lib/db';
import { requireUser } from '../../lib/auth';
import { monthLabel } from '../../lib/portal';
import Flash from '../../components/Flash';
import { createClient } from './actions';

export const metadata = { title: 'Team panel' };

export default async function AdminHome({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireUser(['admin', 'staff']);
  const sp = await searchParams;
  const clients = await q<any>(`
    SELECT c.*, COUNT(r.id)::int AS reports, MAX(r.month) AS last_month
    FROM clients c LEFT JOIN monthly_reports r ON r.client_id = c.id
    GROUP BY c.id ORDER BY c.name`);
  const analyses = await q<any>(`SELECT a.id, a.host, a.score, a.created_at, c.name AS client FROM analyses a LEFT JOIN clients c ON c.id = a.client_id ORDER BY a.created_at DESC LIMIT 8`);
  const thisMonth = new Date().toISOString().slice(0, 7);

  return (
    <>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
        <h1 style={{ fontSize: 28 }}>Clients &amp; reports</h1>
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
          <Link className="btn btn-red" href="/admin/upload">Upload a report</Link>
          <Link className="btn btn-ghost" href="/seo-analyzer">Run website analyzer</Link>
        </div>
      </div>
      {clients.length === 0 && (
        <div className="card" style={{ marginBottom: 18, background: '#F6F7FB' }}>
          <b>How client reports work</b>
          <ol className="muted" style={{ margin: '8px 0 0', paddingLeft: 20, lineHeight: 1.8 }}>
            <li>Add a client on the right (with a login email and temporary password).</li>
            <li>Click <b>Upload a report</b>: add the PDF, Excel/other files, key numbers and keyword rankings for the month.</li>
            <li>The client logs in at <b>/login</b> and sees the reports, charts, rankings and month-on-month comparison.</li>
          </ol>
        </div>
      )}
      <Flash ok={sp.ok} err={sp.err} />
      <div className="row" style={{ alignItems: 'flex-start' }}>
        <div className="card" style={{ flex: '2 1 520px', minWidth: 0 }}>
          <b style={{ fontSize: 18 }}>Clients ({clients.length})</b>
          {clients.length === 0 && <p className="muted">No clients yet. Add your first client on the right.</p>}
          <div className="scroll-x" style={{ marginTop: 10 }}>
            <table className="t" style={{ minWidth: 520 }}>
              <thead><tr><th>Client</th><th className="r">Reports</th><th>Latest</th><th></th></tr></thead>
              <tbody>
                {clients.map((c) => (
                  <tr key={c.id}>
                    <td><Link href={`/admin/clients/${c.id}`} style={{ fontWeight: 700, color: 'var(--ink)' }}>{c.name}</Link><div className="muted small">{c.website.replace(/^https?:\/\//, '')}</div></td>
                    <td className="r">{c.reports}</td>
                    <td>{c.last_month ? <span className={`pill ${c.last_month >= thisMonth ? 'pass' : 'warn'}`}>{monthLabel(c.last_month)}</span> : <span className="pill warn">None yet</span>}</td>
                    <td className="r"><Link href={`/admin/clients/${c.id}`}>Upload / manage</Link> · <Link href={`/dashboard?client=${c.id}`}>View as client</Link></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <form action={createClient} className="card" style={{ flex: '1 1 320px', display: 'grid', gap: 12 }}>
          <b style={{ fontSize: 18 }}>Add a client</b>
          <label className="field">Business name<input className="input" name="name" required maxLength={100} /></label>
          <label className="field">Website<input className="input" name="website" required placeholder="example.com" maxLength={200} /></label>
          <div className="muted small" style={{ fontWeight: 700, marginTop: 4 }}>Client login (optional, can be added later)</div>
          <label className="field">Contact name<input className="input" name="contact" maxLength={80} /></label>
          <label className="field">Login email<input className="input" type="email" name="email" maxLength={120} /></label>
          <label className="field">Temporary password<input className="input" type="text" name="password" minLength={8} maxLength={100} autoComplete="new-password" /></label>
          <button className="btn btn-red" type="submit">Create client</button>
        </form>
      </div>

      <div className="card" style={{ marginTop: 18 }}>
        <b style={{ fontSize: 18 }}>Recent SEO analyzer reports</b>
        <div className="scroll-x" style={{ marginTop: 10 }}>
          <table className="t" style={{ minWidth: 520 }}>
            <thead><tr><th>Website</th><th className="r">Score</th><th>Client</th><th>Date</th><th></th></tr></thead>
            <tbody>
              {analyses.map((a) => (
                <tr key={a.id}><td style={{ fontWeight: 600 }}>{a.host}</td><td className="r">{a.score}</td><td>{a.client ?? <span className="muted">—</span>}</td><td className="muted">{new Date(a.created_at).toLocaleDateString('en-US', { dateStyle: 'medium' })}</td><td className="r"><Link href={`/seo-analyzer/report/${a.id}`}>Open</Link> · <a href={`/api/analyses/${a.id}/pdf`}>PDF</a></td></tr>
              ))}
            </tbody>
          </table>
          {analyses.length === 0 && <p className="muted">No reports yet. <Link href="/seo-analyzer">Run the SEO Analyzer</Link>.</p>}
        </div>
      </div>
    </>
  );
}
