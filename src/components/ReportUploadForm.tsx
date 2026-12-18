import { METRICS, type MonthlyReport } from '../lib/portal';
import { uploadReport } from '../app/admin/actions';

/** The monthly report upload form. With `clients` it shows a client picker (used on /admin/upload). */
export default function ReportUploadForm({ clientId, clients, latest }: { clientId?: string; clients?: { id: string; name: string }[]; latest?: MonthlyReport }) {
  const nextMonth = new Date().toISOString().slice(0, 7);
  return (
    <form action={uploadReport} className="card" style={{ flex: '1 1 460px', minWidth: 0, display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))', gap: 14 }}>
      <b style={{ gridColumn: '1 / -1', fontSize: 18 }}>Upload a monthly report</b>
      {clients ? (
        <label className="field" style={{ gridColumn: '1 / -1' }}>Client
          <select className="input" name="clientId" required defaultValue="">
            <option value="" disabled>Choose a client…</option>
            {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </label>
      ) : <input type="hidden" name="clientId" value={clientId} />}
      <label className="field">Report month<input className="input" type="month" name="month" required defaultValue={nextMonth} /></label>
      <label className="field">Title (optional)<input className="input" name="title" placeholder="e.g. December SEO report" maxLength={120} /></label>

      <fieldset style={{ gridColumn: '1 / -1', border: '1px solid var(--line)', borderRadius: 12, padding: 14, display: 'grid', gap: 12 }}>
        <legend style={{ fontWeight: 700, padding: '0 6px' }}>Files</legend>
        <label className="field">Main report (PDF) — the client can read it right on the dashboard
          <input className="input" type="file" name="pdf" accept="application/pdf" />
        </label>
        <label className="field">More files (optional, up to 10): Excel, CSV, Word, PowerPoint, images or ZIP
          <input className="input" type="file" name="files" multiple accept=".pdf,.xlsx,.xls,.csv,.docx,.doc,.pptx,.ppt,.png,.jpg,.jpeg,.webp,.txt,.zip" />
          <span className="muted" style={{ fontWeight: 400, fontSize: 12 }}>e.g. Ahrefs/Semrush exports, Google Ads report, social media report, screenshots. Max 25 MB each.</span>
        </label>
      </fieldset>

      <div className="small" style={{ gridColumn: '1 / -1', fontWeight: 700 }}>Key numbers for the client&apos;s charts and month-on-month comparison (leave blank if not tracked)</div>
      {METRICS.map((m) => (
        <label key={m.key} className="field" style={{ fontSize: 12 }}>{m.label}
          <input className="input" name={m.key} inputMode="decimal" placeholder={latest?.metrics[m.key] !== undefined ? `Last: ${latest.metrics[m.key]}` : ''} />
        </label>
      ))}
      <label className="field" style={{ gridColumn: '1 / -1' }}>Keyword rankings (CSV)
        <input className="input" type="file" name="rankings" accept=".csv,text/csv" />
        <span className="muted" style={{ fontWeight: 400, fontSize: 12 }}>Columns: keyword, position, search_volume, url. Exports from Ahrefs, Semrush or Search Console work if you rename the columns. <a href="/rankings-template.csv" download>Download template</a></span>
      </label>
      <label className="field" style={{ gridColumn: '1 / -1' }}>Highlights for the client (one per line)
        <textarea className="input" name="highlights" rows={4} maxLength={3000} placeholder={'13 more keywords reached page 1.\nMobile PageSpeed improved from 51 to 72.'} />
      </label>
      <button className="btn btn-red" type="submit" style={{ gridColumn: '1 / -1' }}>Upload &amp; publish to client</button>
      <p className="muted small" style={{ gridColumn: '1 / -1', margin: 0 }}>Uploading again for the same month updates that report and adds the new files.</p>
    </form>
  );
}
