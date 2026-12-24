export type Status = 'pass' | 'warn' | 'fail' | 'info';
export type Category = 'technical' | 'onpage' | 'performance' | 'content';

export const CATEGORY_LABELS: Record<Category, string> = {
  technical: 'Technical SEO',
  onpage: 'On-page SEO',
  performance: 'Speed & mobile',
  content: 'Content & AI readiness',
};

export interface Check {
  id: string;
  category: Category;
  title: string;
  status: Status;
  /** What we actually measured on the site — always factual */
  found: string;
  why: string;
  fix: string;
  /** importance 1–5, used for score weighting and ordering */
  weight: number;
}

export interface Metric {
  label: string;
  value: string;
  source: string;
}

export interface PageSpeedResult {
  strategy: 'mobile' | 'desktop';
  performance: number | null;
  seo: number | null;
  accessibility: number | null;
  bestPractices: number | null;
  lcpMs: number | null;
  cls: number | null;
  tbtMs: number | null;
  fcpMs: number | null;
  fieldLcpMs: number | null;
  fieldCategory: string | null;
  opportunities: { title: string; savingsMs: number }[];
}

export interface BacklinkData {
  connected: boolean;
  error?: string;
  rank?: number | null;
  backlinks?: number | null;
  referringDomains?: number | null;
  keywords?: { keyword: string; position: number; searchVolume: number | null; url: string }[];
  totalKeywords?: number | null;
  locationName?: string;
  fetchedAt?: string;
}

export interface TrafficData {
  estimates?: { connected: boolean; error?: string; countries: { code: string; name: string; organic: number | null; paid: number | null; keywords: number | null }[]; total?: number | null };
  tranco?: { rank: number | null; date?: string } | null;
  /** true when Google has real Chrome user data (CrUX) for the page */
  crux: boolean | null;
  markets: { name: string; signals: string[] }[];
}

export interface PageDetails {
  serp: { title: string; description: string; displayUrl: string };
  headings: { level: number; text: string }[];
  headingCounts: { h1: number; h2: number; h3: number; h4: number; h5: number; h6: number };
  keywords: { word: string; count: number; density: number }[];
  phrases: { phrase: string; count: number }[];
  readability: { sentences: number; avgSentenceWords: number; flesch: number | null; label: string };
  textHtmlRatio: number;
  links: {
    internal: { url: string; text: string }[]; external: { url: string; text: string; nofollow: boolean }[];
    internalCount: number; externalCount: number; nofollowCount: number; broken: string[]; checked: number;
  };
  images: { total: number; missingAlt: string[]; missingAltCount: number; missingSize: number; lazy: number };
  social: { ogTitle: string | null; ogDescription: string | null; ogImage: string | null; twitterCard: string | null };
  schemaTypes: string[];
  technical: {
    status: number; finalUrl: string; redirects: string[]; responseMs: number; htmlKb: number; https: boolean;
    canonical: string | null; metaRobots: string | null; lang: string | null; charset: string | null; viewport: string | null;
    favicon: boolean; hreflang: number; compression: string | null; server: string | null;
    robotsTxt: boolean; sitemapsListed: number; sitemap: { url: string; count: number; isIndex: boolean } | null;
  };
  security: { hsts: boolean; csp: boolean; xFrameOptions: boolean; xContentType: boolean; referrerPolicy: boolean };
  resources: { scripts: number; externalScripts: number; stylesheets: number; iframes: number; thirdPartyDomains: string[] };
  tech: string[];
}

export interface AnalysisResult {
  version: 1;
  url: string;
  finalUrl: string;
  host: string;
  checkedAt: string;
  location: string;
  keyword: string | null;
  score: number;
  categoryScores: { category: Category; label: string; score: number | null; errors: number; warnings: number }[];
  counts: { pass: number; warn: number; fail: number };
  checks: Check[];
  metrics: Metric[];
  pagespeed: { mobile: PageSpeedResult | null; desktop: PageSpeedResult | null; error?: string };
  backlinks: BacklinkData;
  quickWins: { title: string; detail: string }[];
  summary: string;
  /** Added in v2 reports; older reports do not have it */
  details?: PageDetails;
  /** Added Dec 2026 */
  traffic?: TrafficData;
}
