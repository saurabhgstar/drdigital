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
}
