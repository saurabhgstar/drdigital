import type { AnalysisResult, Check, Status } from './types';

/**
 * The AI Website Checker groups the same real checks the SEO Analyzer runs into six
 * plain-English areas. No number here is estimated: an area with nothing measured shows "not measured".
 */
export type AreaId = 'seo' | 'speed' | 'mobile' | 'ai' | 'content' | 'trust';

export const AREAS: { id: AreaId; name: string; note: string; checks: string[]; needsPageSpeed?: boolean; icon: string }[] = [
  { id: 'seo', name: 'SEO', note: 'Titles, meta, headings, indexing', icon: 'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14zM21 21l-5-5',
    checks: ['status', 'indexable', 'robots', 'sitemap', 'canonical', 'lang', 'redirect-chain', 'title', 'description', 'h1', 'h2', 'heading-order', 'keyword', 'url', 'charset'] },
  { id: 'speed', name: 'Speed', note: 'Load time and Core Web Vitals', icon: 'M13 2L4 14h7l-1 8 9-12h-7z', needsPageSpeed: true,
    checks: ['response', 'html-size', 'compression', 'lcp', 'tbt'] },
  { id: 'mobile', name: 'Mobile', note: 'Mobile set-up, layout stability, mobile score', icon: 'M7 2h10v20H7zM11 18h2', needsPageSpeed: true,
    checks: ['viewport', 'cls', 'psi-mobile'] },
  { id: 'ai', name: 'AI search readiness', note: 'Schema, business identity, FAQs, llms.txt', icon: 'M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z',
    checks: ['schema', 'entity', 'faq', 'llms'] },
  { id: 'content', name: 'Content', note: 'Depth, images, internal and broken links', icon: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
    checks: ['words', 'alt', 'internal-links', 'broken-links', 'analytics'] },
  { id: 'trust', name: 'Security & trust', note: 'HTTPS, contact details, sharing tags', icon: 'M12 3l7 4v5c0 4.5-3 8-7 9-4-1-7-4.5-7-9V7zM9 12l2 2 4-4',
    checks: ['https', 'http-redirect', 'mixed', 'security-headers', 'favicon', 'contact', 'og'] },
];

const VALUE: Record<Status, number | null> = { pass: 1, warn: 0.5, fail: 0, info: null };

export interface AreaResult {
  id: AreaId; name: string; note: string; icon: string;
  score: number | null; label: string; color: string; bg: string;
  checks: Check[]; errors: number; warnings: number; passed: number;
}

export function tone(score: number | null) {
  if (score === null) return { label: 'Not measured', color: '#6B7390', bg: '#EEF0F6' };
  if (score >= 80) return { label: 'Good', color: '#1A7F45', bg: '#E3F5EA' };
  if (score >= 60) return { label: 'Needs work', color: '#9A5B00', bg: '#FDF1DC' };
  return { label: 'Poor', color: '#C41A20', bg: '#FDE8E9' };
}

export function areaResults(r: AnalysisResult): AreaResult[] {
  const hasPsi = !!r.pagespeed?.mobile;
  return AREAS.map((a) => {
    const checks = r.checks.filter((c) => a.checks.includes(c.id));
    const scored = checks.filter((c) => VALUE[c.status] !== null);
    const w = scored.reduce((s, c) => s + c.weight, 0);
    const v = scored.reduce((s, c) => s + c.weight * (VALUE[c.status] as number), 0);
    const score = (a.needsPageSpeed && !hasPsi) || !w ? null : Math.round((v / w) * 100);
    return {
      id: a.id, name: a.name, note: a.note, icon: a.icon, score, ...tone(score), checks,
      errors: checks.filter((c) => c.status === 'fail').length,
      warnings: checks.filter((c) => c.status === 'warn').length,
      passed: checks.filter((c) => c.status === 'pass').length,
    };
  });
}

/** Issues to fix first: errors before warnings, most important first, each tagged with its area. */
export function fixFirst(r: AnalysisResult, limit = 8) {
  const areaOf = new Map<string, string>();
  for (const a of AREAS) for (const id of a.checks) areaOf.set(id, a.name);
  return r.checks
    .filter((c) => c.status === 'fail' || c.status === 'warn')
    .sort((a, b) => (a.status === b.status ? b.weight - a.weight : a.status === 'fail' ? -1 : 1))
    .slice(0, limit)
    .map((c) => ({ ...c, area: areaOf.get(c.id) || 'SEO', severity: c.status === 'fail' || c.weight >= 4 ? 'High' : 'Medium' }));
}

export const TOTAL_CHECKS = AREAS.reduce((n, a) => n + a.checks.length, 0);
