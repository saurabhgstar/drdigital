import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import FullReport from '../../../../../components/report/FullReport';
import { one, q } from '../../../../../lib/db';
import { getUser, isTeam } from '../../../../../lib/auth';
import { canDownloadPdf } from '../../../../../lib/pdfAccess';
import type { AnalysisResult } from '../../../../../lib/analyzer/types';
import { attachToClient } from './actions';

export const metadata: Metadata = { title: 'Website analysis report', robots: { index: false } };

export default async function ReportPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; pdf?: string }> }) {
  const { id } = await params;
  const sp = await searchParams;
  const row = await one<any>('SELECT a.*, c.name AS client_name FROM analyses a LEFT JOIN clients c ON c.id = a.client_id WHERE a.id = $1', [id]);
  if (!row) notFound();
  const r: AnalysisResult = typeof row.data === 'string' ? JSON.parse(row.data) : row.data;
  const user = await getUser();
  const team = isTeam(user);
  // Clients may only see reports attached to their own account or public ones
  if (user?.role === 'client' && row.client_id && row.client_id !== user.clientId) notFound();
  const clients = team ? await q<any>('SELECT id, name FROM clients ORDER BY name') : [];
  const unlocked = await canDownloadPdf(row);

  const teamTools = team ? (
    <form action={attachToClient} className="card" style={{ marginTop: 14, display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'flex-end', background: '#fffdf5', borderColor: '#f3e3b5' }}>
      <input type="hidden" name="id" value={id} />
      <b style={{ flexBasis: '100%' }}>Team tools {row.client_name ? <span className="pill pass" style={{ marginLeft: 8 }}>Saved to {row.client_name}</span> : null}</b>
      <label className="field" style={{ flex: '1 1 200px' }}>Save to client account
        <select className="input" name="clientId" defaultValue={row.client_id ?? ''}>
          <option value="">— Not attached —</option>
          {clients.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
      </label>
      <label className="field" style={{ flex: '1 1 200px' }}>Prepared for (shown on PDF)
        <input className="input" name="preparedFor" defaultValue={row.prepared_for ?? ''} placeholder="e.g. Gempundit" maxLength={80} />
      </label>
      <button className="btn btn-dark" type="submit">Save</button>
      <span className="muted small" style={{ flexBasis: '100%' }}>Team members download the PDF without the lead form. Share the report link with the prospect: they fill in their details to download it.</span>
      {sp.saved && <span className="ok-box" style={{ flexBasis: '100%' }}>Saved. The PDF now shows your name as the preparer{row.client_name ? ` and the report appears in ${row.client_name}'s dashboard` : ''}.</span>}
    </form>
  ) : undefined;

  return (
    <div style={{ background: 'var(--bg)', minHeight: '80vh' }}>
      <div className="container" style={{ padding: '28px 24px 72px', maxWidth: 1280 }}>
        <FullReport id={id} r={r} unlocked={unlocked} autoOpenPdf={!!sp.pdf} teamTools={teamTools} />
      </div>
    </div>
  );
}
