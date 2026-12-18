import 'server-only';
import { cookies } from 'next/headers';
import { one } from './db';
import { getUser, isTeam } from './auth';

/** Who may download an analyzer PDF without filling in the lead form: the team, the report's own client, or a visitor who already shared their details. */
export async function canDownloadPdf(analysis: { id: string; client_id: string | null }) {
  const user = await getUser();
  if (isTeam(user)) return true;
  if (user?.role === 'client' && analysis.client_id && analysis.client_id === user.clientId) return true;
  const leadId = (await cookies()).get(`dda_pdf_${analysis.id}`)?.value;
  if (!leadId || leadId.length > 40) return false;
  return !!(await one('SELECT id FROM leads WHERE id = $1 AND analysis_id = $2', [leadId, analysis.id]));
}
