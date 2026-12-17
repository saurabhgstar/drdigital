import { requireUser } from '../../../../lib/auth';
import { q } from '../../../../lib/db';
import Flash from '../../../../components/Flash';
import { addRedirect, deleteRedirect } from '../actions';

export const metadata = { title: 'Redirects' };

export default async function Redirects({ searchParams }: { searchParams: Promise<{ ok?: string; err?: string }> }) {
  await requireUser(['admin', 'staff']);
  const sp = await searchParams;
  const rows = await q<any>('SELECT * FROM redirects ORDER BY from_path');
  return (
    <>
      <h1 style={{ fontSize: 28 }}>Redirects</h1>
      <p className="muted" style={{ marginTop: 6, maxWidth: 760 }}>Send visitors and Google from an old address to a new one, so you keep your rankings. Use these when moving from the old website. Renaming a page or post adds a redirect automatically.</p>
      <Flash ok={sp.ok} err={sp.err} />
      <form action={addRedirect} className="card" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end' }}>
        <label className="field" style={{ flex: '1 1 240px' }}>Old address<input className="input" name="from" required placeholder="/old-page or full old URL" /></label>
        <label className="field" style={{ flex: '1 1 240px' }}>New address<input className="input" name="to" required placeholder="/services/seo" /></label>
        <label className="field">Type<select className="input" name="code" defaultValue="301"><option value="301">Permanent (301) – recommended</option><option value="302">Temporary (302)</option></select></label>
        <button className="btn btn-red">Add redirect</button>
      </form>
      <div className="card scroll-x" style={{ marginTop: 16 }}>
        <table className="t" style={{ minWidth: 600 }}>
          <thead><tr><th>Old address</th><th>New address</th><th>Type</th><th className="r">Visits</th><th></th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}><td style={{ fontWeight: 600 }}>{r.from_path}</td><td>{r.to_path}</td><td>{r.code}</td><td className="r">{r.hits}</td>
                <td className="r"><form action={deleteRedirect}><input type="hidden" name="id" value={r.id} /><button style={{ background: 'none', border: 0, color: 'var(--bad)', cursor: 'pointer' }}>Remove</button></form></td></tr>
            ))}
          </tbody>
        </table>
        {rows.length === 0 && <p className="muted">No redirects yet.</p>}
      </div>
    </>
  );
}
