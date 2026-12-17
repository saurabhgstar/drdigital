import { one } from '../../../../../lib/db';
import { getUser } from '../../../../../lib/auth';
import { renderReportPdf } from '../../../../../lib/pdf';
import type { AnalysisResult } from '../../../../../lib/analyzer/types';

export const runtime = 'nodejs';

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const row = await one<any>('SELECT a.*, u.name AS creator FROM analyses a LEFT JOIN users u ON u.id = a.created_by WHERE a.id = $1', [id]);
  if (!row) return new Response('Not found', { status: 404 });
  const user = await getUser();
  if (user?.role === 'client' && row.client_id && row.client_id !== user.clientId) return new Response('Not found', { status: 404 });
  const r: AnalysisResult = typeof row.data === 'string' ? JSON.parse(row.data) : row.data;
  const pdf = await renderReportPdf(r, { reportId: id.toUpperCase(), preparedFor: row.prepared_for, preparedBy: row.creator ? `${row.creator}, Dr. Digital Ads` : null });
  const name = `SEO-report-${r.host.replace(/[^a-z0-9.-]/gi, '')}-${r.checkedAt.slice(0, 10)}.pdf`;
  return new Response(new Uint8Array(pdf), { headers: { 'content-type': 'application/pdf', 'content-disposition': `attachment; filename="${name}"` } });
}
