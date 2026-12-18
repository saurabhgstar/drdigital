import { one } from '../../../../../lib/db';
import { getUser, isTeam } from '../../../../../lib/auth';
import { readFile } from '../../../../../lib/storage';

export const runtime = 'nodejs';

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response('Please sign in', { status: 401 });
  const { id } = await params;
  const r = await one<any>('SELECT client_id, pdf_path, pdf_name, month FROM monthly_reports WHERE id = $1', [id]);
  if (!r || !r.pdf_path) return new Response('Not found', { status: 404 });
  if (!isTeam(user) && user.clientId !== r.client_id) return new Response('Not found', { status: 404 });
  const data = await readFile(r.pdf_path);
  const name = (r.pdf_name || `report-${r.month}.pdf`).replace(/[^a-zA-Z0-9._ -]/g, '_');
  return new Response(new Uint8Array(data), { headers: { 'content-type': 'application/pdf', 'content-disposition': `${new URL(req.url).searchParams.has('inline') ? 'inline' : 'attachment'}; filename="${name}"`, 'x-content-type-options': 'nosniff', 'cache-control': 'private, no-store' } });
}
