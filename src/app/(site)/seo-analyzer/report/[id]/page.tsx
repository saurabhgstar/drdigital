import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import ReportView from '../../../../../components/ReportView';
import { one, q } from '../../../../../lib/db';
import { getUser, isTeam } from '../../../../../lib/auth';
import type { AnalysisResult } from '../../../../../lib/analyzer/types';
import { attachToClient, submitLead } from './actions';

export const metadata: Metadata = { title: 'SEO report', robots: { index: false } };

export default async function ReportPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ saved?: string; lead?: string }> }) {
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
  const checked = new Date(r.checkedAt).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <>
      
      <div style={{ background: 'var(--bg)', minHeight: '80vh' }}>
        <div className="container" style={{ padding: '32px 24px 72px' }}>
          <div className="card" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 14 }}>
            <div>
              <h1 style={{ fontSize: 24, overflowWrap: 'anywhere' }}>SEO report: {r.host}</h1>
              <div className="muted small" style={{ marginTop: 4 }}>Checked {checked} · {r.finalUrl} · Market: {r.location}{r.keyword ? ` · Keyword: "${r.keyword}"` : ''}</div>
            </div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              <a className="btn btn-dark" href={`/api/analyses/${id}/pdf`}>Download PDF</a>
              <a className="btn btn-ghost" href="/seo-analyzer">New check</a>
            </div>
          </div>

          {team && (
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
              {sp.saved && <span className="ok-box" style={{ flexBasis: '100%' }}>Saved. The PDF now shows your name as the preparer{row.client_name ? ` and the report appears in ${row.client_name}'s dashboard` : ''}.</span>}
            </form>
          )}

          <div style={{ marginTop: 18 }}><ReportView r={r} /></div>

          {!team && (
            <div className="card" style={{ marginTop: 18, background: 'var(--ink)', color: '#fff', border: 0 }}>
              <div className="row" style={{ alignItems: 'center' }}>
                <div style={{ flex: '1 1 340px' }}>
                  <h2 style={{ fontSize: 26 }}>Get a detailed analysis and fix plan in 24 hours</h2>
                  <p style={{ color: '#b6bfdc', lineHeight: 1.6 }}>A certified strategist will review this report, add competitor and keyword research, and send you a step-by-step plan. Free, no obligation.</p>
                </div>
                {sp.lead ? (
                  <p className="ok-box" style={{ flex: '1 1 340px' }}>Thank you! Your detailed analysis report will reach your inbox within 24 hours.</p>
                ) : (
                  <form action={submitLead} style={{ flex: '1 1 340px', display: 'grid', gap: 10 }}>
                    <input type="hidden" name="id" value={id} />
                    <label className="field" style={{ color: '#dce3fa' }}>Your name<input className="input" name="name" required maxLength={80} /></label>
                    <label className="field" style={{ color: '#dce3fa' }}>Work email<input className="input" type="email" name="email" required maxLength={120} /></label>
                    <label className="field" style={{ color: '#dce3fa' }}>Phone (optional)<input className="input" type="tel" name="phone" maxLength={30} /></label>
                    <button className="btn btn-red" type="submit">Send me the detailed report</button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
