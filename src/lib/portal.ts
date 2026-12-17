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
}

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
  return rows.map((r) => ({ ...r, metrics: typeof r.metrics === 'string' ? JSON.parse(r.metrics) : r.metrics || {} }));
}
