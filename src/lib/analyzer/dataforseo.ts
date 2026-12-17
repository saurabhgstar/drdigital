import 'server-only';
import type { BacklinkData } from './types';

/**
 * DataForSEO (https://dataforseo.com) — backlinks summary and ranked keywords.
 * If credentials are missing we return { connected: false } and the report says so.
 * We never estimate or invent these numbers ourselves.
 */
const LOCATIONS: Record<string, { code: number; name: string; lang: string }> = {
  US: { code: 2840, name: 'United States', lang: 'en' },
  IN: { code: 2356, name: 'India', lang: 'en' },
  GB: { code: 2826, name: 'United Kingdom', lang: 'en' },
  AU: { code: 2036, name: 'Australia', lang: 'en' },
  CA: { code: 2124, name: 'Canada', lang: 'en' },
  AE: { code: 2784, name: 'United Arab Emirates', lang: 'en' },
};
export const LOCATION_OPTIONS = Object.entries(LOCATIONS).map(([id, l]) => ({ id, name: l.name }));
export function locationName(id: string) {
  return (LOCATIONS[id] ?? LOCATIONS.US).name;
}

async function post(path: string, body: unknown) {
  const auth = Buffer.from(`${process.env.DATAFORSEO_LOGIN}:${process.env.DATAFORSEO_PASSWORD}`).toString('base64');
  const res = await fetch(`https://api.dataforseo.com/v3/${path}`, {
    method: 'POST',
    headers: { authorization: `Basic ${auth}`, 'content-type': 'application/json' },
    body: JSON.stringify([body]),
    signal: AbortSignal.timeout(45000),
  });
  const json: any = await res.json();
  const task = json?.tasks?.[0];
  if (!res.ok || !task || task.status_code >= 40000) throw new Error(task?.status_message || json?.status_message || `DataForSEO error ${res.status}`);
  return task.result?.[0] ?? null;
}

export async function getBacklinkData(host: string, locId: string): Promise<BacklinkData> {
  if (!process.env.DATAFORSEO_LOGIN || !process.env.DATAFORSEO_PASSWORD) return { connected: false };
  const loc = LOCATIONS[locId] ?? LOCATIONS.US;
  const target = host.replace(/^www\./, '');
  try {
    const [summary, ranked] = await Promise.all([
      post('backlinks/summary/live', { target, include_subdomains: true }),
      post('dataforseo_labs/google/ranked_keywords/live', {
        target,
        location_code: loc.code,
        language_code: loc.lang,
        limit: 20,
        order_by: ['ranked_serp_element.serp_item.rank_group,asc'],
      }),
    ]);
    const keywords = (ranked?.items ?? []).map((it: any) => ({
      keyword: it.keyword_data?.keyword ?? '',
      position: it.ranked_serp_element?.serp_item?.rank_group ?? null,
      searchVolume: it.keyword_data?.keyword_info?.search_volume ?? null,
      url: it.ranked_serp_element?.serp_item?.relative_url ?? it.ranked_serp_element?.serp_item?.url ?? '',
    }));
    return {
      connected: true,
      rank: summary?.rank ?? null,
      backlinks: summary?.backlinks ?? null,
      referringDomains: summary?.referring_domains ?? null,
      totalKeywords: ranked?.total_count ?? null,
      keywords,
      locationName: loc.name,
      fetchedAt: new Date().toISOString(),
    };
  } catch (e: any) {
    return { connected: true, error: e?.message || 'Backlink data could not be loaded.' };
  }
}
