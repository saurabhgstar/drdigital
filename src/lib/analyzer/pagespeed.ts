import 'server-only';
import type { PageSpeedResult } from './types';

/** Google PageSpeed Insights v5 — real Lighthouse lab data + Chrome UX Report field data when available. */
export async function runPageSpeed(url: string, strategy: 'mobile' | 'desktop'): Promise<PageSpeedResult> {
  const api = new URL('https://www.googleapis.com/pagespeedonline/v5/runPagespeed');
  api.searchParams.set('url', url);
  api.searchParams.set('strategy', strategy);
  // Performance only: running all four Lighthouse categories made Google's test too slow to finish in time.
  api.searchParams.append('category', 'performance');
  if (process.env.PAGESPEED_API_KEY) api.searchParams.set('key', process.env.PAGESPEED_API_KEY);

  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 90000);
  let json: any;
  try {
    const res = await fetch(api, { signal: ctrl.signal });
    json = await res.json();
    if (!res.ok) throw new Error(json?.error?.message || `PageSpeed returned ${res.status}`);
  } finally {
    clearTimeout(t);
  }
  const lr = json.lighthouseResult ?? {};
  const cat = lr.categories ?? {};
  const audits = lr.audits ?? {};
  const score = (c: any) => (typeof c?.score === 'number' ? Math.round(c.score * 100) : null);
  const num = (a: any) => (typeof a?.numericValue === 'number' ? a.numericValue : null);
  const field = json.loadingExperience?.metrics?.LARGEST_CONTENTFUL_PAINT_MS;

  const opportunities = Object.values<any>(audits)
    .filter((a) => a?.details?.type === 'opportunity' && (a.details.overallSavingsMs ?? 0) >= 300)
    .sort((a, b) => b.details.overallSavingsMs - a.details.overallSavingsMs)
    .slice(0, 5)
    .map((a) => ({ title: a.title as string, savingsMs: Math.round(a.details.overallSavingsMs) }));

  return {
    strategy,
    performance: score(cat.performance),
    seo: score(cat.seo),
    accessibility: score(cat.accessibility),
    bestPractices: score(cat['best-practices']),
    lcpMs: num(audits['largest-contentful-paint']),
    cls: num(audits['cumulative-layout-shift']),
    tbtMs: num(audits['total-blocking-time']),
    fcpMs: num(audits['first-contentful-paint']),
    fieldLcpMs: typeof field?.percentile === 'number' ? field.percentile : null,
    fieldCategory: json.loadingExperience?.overall_category ?? null,
    opportunities,
  };
}
