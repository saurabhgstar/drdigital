import 'server-only';
import type { CheerioAPI } from 'cheerio';
import type { TrafficData } from './types';

/**
 * Traffic & audience section of the analyzer.
 * - Estimated monthly search traffic by country: DataForSEO Labs (domain_rank_overview), only when credentials are set.
 * - Popularity: Tranco top-1M list rank (free research ranking), when the domain is in it.
 * - Real-user data: whether Google has Chrome UX Report data for the page (from PageSpeed Insights).
 * - Target-market signals: read from the page itself (domain, language, hreflang, currency, phone codes, address).
 * We never make up visit numbers: without DataForSEO the report shows signals and says how to get estimates.
 */
const COUNTRIES: { code: string; name: string; loc: number; lang: string }[] = [
  { code: 'US', name: 'United States', loc: 2840, lang: 'en' },
  { code: 'IN', name: 'India', loc: 2356, lang: 'en' },
  { code: 'GB', name: 'United Kingdom', loc: 2826, lang: 'en' },
  { code: 'CA', name: 'Canada', loc: 2124, lang: 'en' },
  { code: 'AU', name: 'Australia', loc: 2036, lang: 'en' },
  { code: 'AE', name: 'United Arab Emirates', loc: 2784, lang: 'en' },
];

async function dfs(path: string, body: unknown) {
  const auth = Buffer.from(`${process.env.DATAFORSEO_LOGIN}:${process.env.DATAFORSEO_PASSWORD}`).toString('base64');
  const res = await fetch(`https://api.dataforseo.com/v3/${path}`, {
    method: 'POST', headers: { authorization: `Basic ${auth}`, 'content-type': 'application/json' }, body: JSON.stringify([body]), signal: AbortSignal.timeout(40000),
  });
  const json: any = await res.json();
  const task = json?.tasks?.[0];
  if (!res.ok || !task || task.status_code >= 40000) throw new Error(task?.status_message || json?.status_message || `DataForSEO error ${res.status}`);
  return task.result?.[0] ?? null;
}

export async function getTrafficEstimates(host: string): Promise<TrafficData['estimates']> {
  if (!process.env.DATAFORSEO_LOGIN || !process.env.DATAFORSEO_PASSWORD) return { connected: false, countries: [] };
  const target = host.replace(/^www\./, '');
  const rows = await Promise.allSettled(COUNTRIES.map((c) => dfs('dataforseo_labs/google/domain_rank_overview/live', { target, location_code: c.loc, language_code: c.lang })));
  const countries = COUNTRIES.map((c, i) => {
    const r = rows[i];
    const m = r.status === 'fulfilled' ? r.value?.items?.[0]?.metrics : null;
    return { code: c.code, name: c.name, organic: m?.organic?.etv != null ? Math.round(m.organic.etv) : null, keywords: m?.organic?.count ?? null, paid: m?.paid?.etv != null ? Math.round(m.paid.etv) : null };
  });
  if (rows.every((r) => r.status === 'rejected')) {
    return { connected: true, countries: [], error: String((rows[0] as PromiseRejectedResult).reason?.message || 'Traffic estimates could not be loaded.') };
  }
  const total = countries.reduce((a, c) => a + (c.organic || 0), 0);
  return { connected: true, countries, total };
}

export async function getTranco(host: string): Promise<TrafficData['tranco']> {
  try {
    const domain = host.replace(/^www\./, '');
    const res = await fetch(`https://tranco-list.eu/api/ranks/domain/${encodeURIComponent(domain)}`, { signal: AbortSignal.timeout(6000), headers: { accept: 'application/json' } });
    if (!res.ok) return null;
    const json: any = await res.json();
    const latest = (json?.ranks || []).sort((a: any, b: any) => String(b.date).localeCompare(String(a.date)))[0];
    return { rank: latest?.rank ?? null, date: latest?.date };
  } catch {
    return null;
  }
}

const TLD: [RegExp, string][] = [[/\.(co\.)?in$/, 'India'], [/\.(co\.)?uk$/, 'United Kingdom'], [/\.com?\.au$|\.au$/, 'Australia'], [/\.ca$/, 'Canada'], [/\.ae$/, 'United Arab Emirates'], [/\.us$/, 'United States'], [/\.sg$/, 'Singapore'], [/\.de$/, 'Germany'], [/\.nz$/, 'New Zealand']];
const REGION: Record<string, string> = { IN: 'India', GB: 'United Kingdom', UK: 'United Kingdom', US: 'United States', AU: 'Australia', CA: 'Canada', AE: 'United Arab Emirates', SG: 'Singapore', DE: 'Germany', NZ: 'New Zealand' };
const PHONE: [RegExp, string][] = [[/^\+?91/, 'India'], [/^\+?971/, 'United Arab Emirates'], [/^\+?44/, 'United Kingdom'], [/^\+?61/, 'Australia'], [/^\+?65/, 'Singapore'], [/^\+?1/, 'United States / Canada']];
const CURRENCY: [RegExp, string][] = [[/₹|\bINR\b|\bRs\.?\s?\d/, 'India'], [/£\s?\d|\bGBP\b/, 'United Kingdom'], [/\bAED\b|د\.إ/, 'United Arab Emirates'], [/\bA\$\s?\d|\bAUD\b/, 'Australia'], [/\bC\$\s?\d|\bCAD\b/, 'Canada'], [/\bUSD\b|US\$/, 'United States']];

export function marketSignals($: CheerioAPI, html: string, host: string): TrafficData['markets'] {
  const found = new Map<string, Set<string>>();
  const add = (country: string, why: string) => { if (!found.has(country)) found.set(country, new Set()); found.get(country)!.add(why); };
  const h = host.toLowerCase();
  for (const [re, c] of TLD) if (re.test(h)) add(c, `Country domain (${h.split('.').slice(-2).join('.')})`);
  const lang = ($('html').attr('lang') || '').trim();
  const reg = lang.split(/[-_]/)[1]?.toUpperCase();
  if (reg && REGION[reg]) add(REGION[reg], `Page language "${lang}"`);
  $('link[rel="alternate"][hreflang]').each((_, el) => {
    const code = String($(el).attr('hreflang') || '').split(/[-_]/)[1]?.toUpperCase();
    if (code && REGION[code]) add(REGION[code], 'hreflang version');
  });
  $('a[href^="tel:"]').slice(0, 10).each((_, el) => {
    const num = String($(el).attr('href') || '').replace(/^tel:/, '').replace(/[^\d+]/g, '');
    if (!num.startsWith('+') && !num.startsWith('00')) return;
    const n = num.replace(/^00/, '+');
    const m = PHONE.find(([re]) => re.test(n));
    if (m) add(m[1], 'Local phone number');
  });
  const text = $('body').text().slice(0, 200000);
  for (const [re, c] of CURRENCY) if ((text.match(new RegExp(re.source, 'g')) || []).length >= 3) add(c, 'Prices in local currency');
  for (const m of html.matchAll(/"addressCountry"\s*:\s*"([A-Za-z ]{2,40})"/g)) {
    const v = m[1].trim(); add(REGION[v.toUpperCase()] || v, 'Address in structured data');
  }
  return [...found.entries()].map(([name, s]) => ({ name, signals: [...s] })).sort((a, b) => b.signals.length - a.signals.length).slice(0, 6);
}

