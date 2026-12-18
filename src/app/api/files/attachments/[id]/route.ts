import { one } from '../../../../../lib/db';
import { getUser, isTeam } from '../../../../../lib/auth';
import { readFile } from '../../../../../lib/storage';

export const runtime = 'nodejs';

/** Serves a file attached to a monthly report: only to the team and the report's own client. */
export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getUser();
  if (!user) return new Response('Please sign in', { status: 401 });
  const { id } = await params;
  const f = await one<any>('SELECT f.path, f.name, f.mime, r.client_id FROM report_files f JOIN monthly_reports r ON r.id = f.report_id WHERE f.id = $1', [id]);
  if (!f || (!isTeam(user) && user.clientId !== f.client_id)) return new Response('Not found', { status: 404 });
  const data = await readFile(f.path);
  const inline = new URL(req.url).searchParams.has('inline') && /^(application\/pdf|image\/)/.test(f.mime);
  const name = f.name.replace(/[^a-zA-Z0-9._ -]/g, '_');
  return new Response(new Uint8Array(data), {
    headers: {
      'content-type': f.mime, 'content-disposition': `${inline ? 'inline' : 'attachment'}; filename="${name}"`,
      'cache-control': 'private, no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'; img-src 'self' data:",
    },
  });
}
