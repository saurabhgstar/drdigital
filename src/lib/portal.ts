import 'server-only';
import { notFound } from 'next/navigation';
import { q, one } from './db';
import type { SessionUser } from './auth';

export const METRICS = [
  { key: 'sessions', label: 'Organic sessions', lowerBetter: false },
  { key: 'top10', label: 'Keywords in top 10', lowerBetter: false },
  { key: 'avgPosition', label: 'Average position', lowerBetter: true },
  { key: 'domainRating', label: 'Domain Rating', lowerBetter: false },
  { key: 'refDomains', label: 'Referring domains', lowerBetter: false },
  { key: 'leads', label: 'Leads from website', lowerBetter: false },
  { key: 'mobileSpeed', label: 'Mobile PageSpeed', lowerBetter: false },
] as const;
export type MetricKey = (typeof METRICS)[number]['key'];

export interface MonthlyReport {
  id: string;
  client_id: string;
  month: string;
  title: string;
  pdf_path: string | null;
  pdf_name: string | null;
  highlights: string | null;
  metrics: Partial<Record<MetricKey, number>>;
  created_at: string;
  uploader: string | null;
  files: ReportFile[];
}

export interface ReportFile { id: string; report_id: string; name: string; mime: string; size: number }

/** File types the team can attach to a report, by extension, with the content type they are served as. */
export const ATTACH_TYPES: Record<string, string> = {
  pdf: 'application/pdf', xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet', xls: 'application/vnd.ms-excel', csv: 'text/csv',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', doc: 'application/msword',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation', ppt: 'application/vnd.ms-powerpoint',
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', webp: 'image/webp', txt: 'text/plain', zip: 'application/zip',
};

export function fileKind(name: string) {
  const ext = name.split('.').pop()?.toLowerCase() || '';
  if (ext === 'pdf') return 'PDF';
  if (['xlsx', 'xls', 'csv'].includes(ext)) return 'Spreadsheet';
  if (['docx', 'doc', 'txt'].includes(ext)) return 'Document';
  if (['pptx', 'ppt'].includes(ext)) return 'Presentation';
  if (['png', 'jpg', 'jpeg', 'webp'].includes(ext)) return 'Image';
  if (ext === 'zip') return 'ZIP archive';
  return 'File';
}

export const fileSize = (b: number) => (b > 1024 * 1024 ? `${(b / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`);

export function monthLabel(m: string) {
  const [y, mo] = m.split('-').map(Number);
  return new Date(Date.UTC(y, mo - 1, 1)).toLocaleDateString('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function fmtNum(v: number | undefined | null) {
  if (v === undefined || v === null || Number.isNaN(v)) return '–';
  return Number.isInteger(v) ? v.toLocaleString('en-US') : v.toLocaleString('en-US', { maximumFractionDigits: 1 });
}

/** Change between two values. Returns null when either value is missing (never guesses). */
export function delta(a: number | undefined, b: number | undefined, lowerBetter: boolean) {
  if (a === undefined || b === undefined || a === null || b === null) return null;
  const d = +(b - a).toFixed(1);
  const pct = a !== 0 ? Math.round((d / Math.abs(a)) * 100) : null;
  const good = d === 0 ? null : lowerBetter ? d < 0 : d > 0;
  return { text: `${d > 0 ? '+' : ''}${fmtNum(d)}${pct !== null ? ` (${pct > 0 ? '+' : ''}${pct}%)` : ''}`, color: good === null ? 'var(--muted)' : good ? 'var(--good)' : 'var(--bad)' };
}

/** Which client's data this user may see. Team members pick via ?client=; clients only see their own. */
export async function resolveClient(user: SessionUser, requested?: string) {
  const id = user.role === 'client' ? user.clientId : requested || (await one<any>('SELECT id FROM clients ORDER BY name LIMIT 1'))?.id;
  if (!id) return null;
  const c = await one<any>('SELECT * FROM clients WHERE id = $1', [id]);
  if (!c) notFound();
  return c as { id: string; name: string; website: string };
}

export async function getReports(clientId: string): Promise<MonthlyReport[]> {
  const rows = await q<any>(
    `SELECT r.*, u.name AS uploader FROM monthly_reports r LEFT JOIN users u ON u.id = r.uploaded_by WHERE r.client_id = $1 ORDER BY r.month ASC`,
    [clientId]
  );
  const files = rows.length ? await q<ReportFile>(`SELECT id, report_id, name, mime, size FROM report_files WHERE report_id IN (SELECT id FROM monthly_reports WHERE client_id = $1) ORDER BY created_at`, [clientId]) : [];
  return rows.map((r) => ({ ...r, metrics: typeof r.metrics === 'string' ? JSON.parse(r.metrics) : r.metrics || {}, files: files.filter((f) => f.report_id === r.id) }));
}
