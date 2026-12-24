import 'server-only';
import { cache } from 'react';
import { q, one, newId } from './db';
import { SEED_CODE, SEED_SEO, SEED_SITE, seedPages } from '../cms/seed';
import { buildPlanPages, PLAN_NAV, PLAN_FOOTER, PLAN_FOOTER_BOTTOM, RENAMES, FEATURED, NAV_CREATIVE_PR_COLUMNS, NAV_CONTENT_GROWTH } from '../cms/expansion/build';
import { CREATIVE_PR, CREATIVE_GROUP, CREATIVE_PR_GROUPS } from '../cms/expansion/creative-pr';
import { themeFor, illustration, whySection } from '../cms/expansion/visuals';
import { buildFinalPages, FINAL_PUBLISH } from '../cms/expansion/finish';
import { PAGE_SEO, POST_SEO, POST_TITLES } from '../cms/expansion/seo';
import { SEED_POSTS } from '../cms/seedPosts';
import { caseStudyPages, caseCards, portfolioSections, CASE_STUDIES, caseGlance, GLANCE_HEADING, GLANCE_NOTE } from '../cms/expansion/case-studies';
import { LONG_POSTS } from '../cms/expansion/blog-long';
import { HOME_FAQ } from '../cms/expansion/home-faq';
import { dropshippingPages, DROPSHIPPING, DROP_NAV_COLUMN } from '../cms/expansion/dropshipping';
import { royaltyPage } from '../cms/expansion/referral';
import type { CodeSettings, Section, SeoFields, SeoSettings, SiteSettings } from '../cms/schema';
import { publicSiteUrl } from './siteUrl';

export interface PageRow {
  id: string; slug: string; kind: 'page' | 'service'; title: string; sections: Section[]; seo: SeoFields;
  card: { title?: string; text?: string; tags?: string[]; icon?: string; featured?: boolean }; published: boolean; sort: number; updated_at: string;
}
export interface PostRow {
  id: string; slug: string; title: string; excerpt: string | null; category: string | null; cover: string | null; body: string;
  author: string | null; published_at: string; status: 'draft' | 'published'; featured: boolean; seo: SeoFields; updated_at: string;
}

const j = (v: any) => (typeof v === 'string' ? JSON.parse(v) : v);
const g = globalThis as unknown as { __ddaSeed?: Promise<void> };

/** First run: fill the CMS with the agency's starting content so the site works immediately. */
async function seed() {
  const done = await one('SELECT key FROM settings WHERE key = $1', ['seeded']);
  if (done) { await migrate(); await migratePlan(); await migrateDesign(); await migrateAnalyzer(); await migrateFinish(); await migrateSeo(); await migrateRedirects(); await migrateLogos(); await migrateCreativePr(); await migrateCaseStudies(); await migrateCasesV2(); await migratePhones(); await migrateRoyalty(); await migrateGstar(); await migrateCopyFixes(); await migrateLaunchContent(); await migrateDropshipping(); await migrateHeroArt(); return migrateDomain(); }
  await q('INSERT INTO settings (key, value) VALUES ($1,$2),($3,$4),($5,$6) ON CONFLICT (key) DO NOTHING', ['site', JSON.stringify(SEED_SITE), 'seo', JSON.stringify({ ...SEED_SEO, siteUrl: publicSiteUrl() }), 'code', JSON.stringify(SEED_CODE)]);
  for (const p of seedPages()) {
    await q('INSERT INTO pages (id, slug, kind, title, sections, seo, card, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8) ON CONFLICT (slug) DO NOTHING', [newId('p_'), p.slug, p.kind, p.title, JSON.stringify(p.sections), JSON.stringify(p.seo), JSON.stringify(p.card), p.sort]);
  }
  for (const p of SEED_POSTS) {
    await q('INSERT INTO posts (id, slug, title, excerpt, category, body, author, published_at, status, featured, seo) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (slug) DO NOTHING', [newId('b_'), p.slug, p.title, p.excerpt, p.category, p.body, 'Dr. Digital Ads SEO team', p.date, 'published', !!p.featured, JSON.stringify({ description: p.excerpt })]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('seeded', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
  await q("INSERT INTO settings (key, value) VALUES ('mig_merge_tools', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
  await migratePlan();
  await migrateDesign();
  await migrateAnalyzer();
  await migrateFinish();
  await migrateSeo();
  await migrateRedirects();
  await migrateLogos();
  await migrateCreativePr();
  await migrateCaseStudies();
  await migrateCasesV2();
  await migratePhones();
  await migrateRoyalty();
  await migrateGstar();
  await migrateCopyFixes();
  await migrateLaunchContent();
  await migrateDropshipping();
  await migrateHeroArt();
  await migrateDomain();
}

/** Site plan (Excel "Dr. Digital Ads Menu"): adds ~150 pages, the mega menu and the new footer. Runs once. */
async function migratePlan() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_plan_v1'])) return;
  for (const [from, to, title] of RENAMES) {
    const old = await one<any>('SELECT id, card FROM pages WHERE slug = $1', [from]);
    if (!old || (await one('SELECT id FROM pages WHERE slug = $1', [to]))) continue;
    const card = { ...j(old.card), title };
    await q('UPDATE pages SET slug = $1, title = $2, card = $3, updated_at = now() WHERE id = $4', [to, title, JSON.stringify(card), old.id]);
    await q('INSERT INTO redirects (id, from_path, to_path, code) VALUES ($1,$2,$3,301) ON CONFLICT (from_path) DO NOTHING', [newId('rd_'), '/' + from, '/' + to]);
  }
  for (const p of buildPlanPages()) {
    const existing = await one<any>('SELECT id FROM pages WHERE slug = $1', [p.slug]);
    if (existing && p.slug === 'services') {
      await q('UPDATE pages SET sections = $1, seo = $2, updated_at = now() WHERE id = $3', [JSON.stringify(p.sections), JSON.stringify(p.seo), existing.id]);
      continue;
    }
    if (existing) continue;
    await q('INSERT INTO pages (id, slug, kind, title, sections, seo, card, published, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [newId('p_'), p.slug, p.kind, p.title, JSON.stringify(p.sections), JSON.stringify(p.seo), JSON.stringify(p.card), p.published, p.sort]);
  }
  for (const r of await q<any>("SELECT id, slug, card FROM pages WHERE kind = 'service' AND slug LIKE 'services/%'")) {
    const featured = FEATURED.includes(r.slug.slice('services/'.length));
    await q('UPDATE pages SET card = $1 WHERE id = $2', [JSON.stringify({ ...j(r.card), featured }), r.id]);
  }
  const row = await one<any>("SELECT value FROM settings WHERE key = 'site'");
  if (row) {
    const site = j(row.value);
    site.nav = PLAN_NAV;
    site.footerColumns = PLAN_FOOTER;
    site.footerBottomLinks = PLAN_FOOTER_BOTTOM;
    site.headerButton = { text: 'Get a Free Proposal', url: '/contact' };
    await q("UPDATE settings SET value = $1 WHERE key = 'site'", [JSON.stringify(site)]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_plan_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Adds the page illustrations and a "Why us" block. Only fills empty hero images and never replaces admin edits. */
async function migrateDesign() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_design_v1'])) return;
  for (const r of await q<any>('SELECT id, slug, kind, sections FROM pages')) {
    const theme = themeFor(r.slug);
    if (!theme) continue;
    const secs: any[] = j(r.sections) || [];
    let changed = false;
    const hero = secs.find((x) => x.type === 'hero');
    if (hero && !String(hero.data?.image || '').trim() && !String(hero.data?.cardValue || '').trim()) { hero.data = { ...hero.data, image: illustration(theme) }; changed = true; }
    const isOffer = r.kind === 'service' || (r.slug.startsWith('marketplace/') && r.slug !== 'marketplace/contact');
    if (isOffer && !secs.some((x) => x.type === 'split')) {
      const at = secs.findIndex((x) => x.type === 'steps');
      secs.splice(at >= 0 ? at + 1 : Math.max(secs.length - 1, 0), 0, { id: newId('s_'), type: 'split', data: whySection(theme) });
      changed = true;
    }
    if (changed) await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), r.id]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_design_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

const NO_PROMO = new Set(['contact', 'request-proposal', 'marketplace/contact', 'academy/contact', 'privacy-policy', 'terms', 'cookie-policy', 'disclaimer', 'careers', 'team']);
/** Adds the Free Website Analyzer box to the home page and content pages, once. Pages that already have one are left alone. */
async function migrateAnalyzer() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_analyzer_v1'])) return;
  for (const r of await q<any>('SELECT id, slug, sections FROM pages')) {
    if (NO_PROMO.has(r.slug)) continue;
    const secs: any[] = j(r.sections) || [];
    if (!secs.length || secs.some((x) => x.type === 'analyzerPromo' || x.type === 'contact')) continue;
    const home = r.slug === '';
    let at = home ? secs.findIndex((x) => x.type === 'badges') + 1 : secs.findIndex((x) => x.type === 'faq');
    if (at <= 0) { const c = secs.map((x) => x.type).lastIndexOf('cta'); at = c >= 0 ? c : secs.length; }
    secs.splice(at, 0, { id: newId('s_'), type: 'analyzerPromo', data: { bg: home ? 'white' : 'white', eyebrow: 'Free Website Analyzer', heading: home ? 'How healthy is your website? Find out in 60 seconds' : 'How healthy is your website?', text: 'Get your SEO, speed, mobile and AI search scores in about a minute, with a prioritized list of what to fix first. 100% free.', buttonText: 'Analyze my website →' } });
    await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), r.id]);
  }
  const row = await one<any>("SELECT value FROM settings WHERE key = 'site'");
  if (row) {
    const site = j(row.value);
    if (site.analyzerButton === undefined) site.analyzerButton = { text: 'Free Website Audit', url: '/seo-analyzer' };
    await q("UPDATE settings SET value = $1 WHERE key = 'site'", [JSON.stringify(site)]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_analyzer_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

const PLACEHOLDER = /\[(Add |Before publishing|Confirm|Name\]|Paste |Job title|Guide title|Local |Publish accurate|Realistic|date\]|Accurate)/;
const promoData = () => ({ bg: 'white', eyebrow: 'Free Website Analyzer', heading: 'How healthy is your website?', text: 'Get your SEO, speed, mobile and AI search scores in about a minute, with a prioritized list of what to fix first. 100% free.', buttonText: 'Analyze my website →' });
/** Same finishing touches as the design and analyzer migrations: hero illustration and analyzer box. */
function decorate(slug: string, secs: any[]) {
  const theme = themeFor(slug);
  const hero = secs.find((x) => x.type === 'hero');
  if (theme && hero && !String(hero.data?.image || '').trim()) hero.data = { ...hero.data, image: illustration(theme) };
  if (!NO_PROMO.has(slug) && !secs.some((x) => x.type === 'analyzerPromo' || x.type === 'contact')) {
    let at = secs.findIndex((x) => x.type === 'faq');
    if (at <= 0) { const c = secs.map((x) => x.type).lastIndexOf('cta'); at = c >= 0 ? c : secs.length; }
    secs.splice(at, 0, { id: newId('s_'), type: 'analyzerPromo', data: promoData() });
  }
  return secs;
}

/** Replaces placeholder drafts with final content and publishes them. Pages the team already edited are left alone. */
async function migrateFinish() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_finish_v1'])) return;
  for (const p of buildFinalPages()) {
    const row = await one<any>('SELECT id, sections, published FROM pages WHERE slug = $1', [p.slug]);
    const secs = decorate(p.slug, JSON.parse(JSON.stringify(p.sections)));
    if (!row) {
      await q('INSERT INTO pages (id, slug, kind, title, sections, seo, card, published, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
        [newId('p_'), p.slug, p.kind, p.title, JSON.stringify(secs), JSON.stringify(p.seo), JSON.stringify(p.card), true, p.sort]);
    } else if (PLACEHOLDER.test(JSON.stringify(j(row.sections) || []))) {
      await q('UPDATE pages SET sections = $1, title = $2, published = true WHERE id = $3', [JSON.stringify(secs), p.title, row.id]);
    } else if (!row.published && p.slug !== 'privacy-policy') {
      await q('UPDATE pages SET published = true WHERE id = $1', [row.id]);
    }
  }
  for (const slug of FINAL_PUBLISH) {
    const row = await one<any>('SELECT id, sections FROM pages WHERE slug = $1', [slug]);
    if (row && !PLACEHOLDER.test(JSON.stringify(j(row.sections) || []))) await q('UPDATE pages SET published = true WHERE id = $1', [row.id]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_finish_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Fills SEO titles, meta descriptions and share images. Only empty or weak values are replaced. */
async function migrateSeo() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_seo_v1'])) return;
  for (const r of await q<any>('SELECT id, slug, seo FROM pages')) {
    const seo = j(r.seo) || {};
    const want = PAGE_SEO[r.slug];
    let changed = false;
    const desc = String(seo.description || '');
    if (want && (desc.length < 120 || desc.length > 165)) { seo.description = want[1]; changed = true; }
    if (want && (!String(seo.title || '').trim() || String(seo.title).length > 44 || changed)) { seo.title = want[0]; changed = true; }
    const theme = themeFor(r.slug);
    if (!String(seo.ogImage || '').trim()) { seo.ogImage = `/og/${theme || 'default'}.png`; changed = true; }
    if (changed) await q('UPDATE pages SET seo = $1 WHERE id = $2', [JSON.stringify(seo), r.id]);
  }
  for (const r of await q<any>('SELECT id, slug, seo FROM posts')) {
    const seo = j(r.seo) || {};
    let ch = false;
    if (POST_SEO[r.slug] && String(seo.description || '').length < 115) { seo.description = POST_SEO[r.slug]; ch = true; }
    if (POST_TITLES[r.slug] && (!String(seo.title || '').trim() || String(seo.title).length > 44)) { seo.title = POST_TITLES[r.slug]; ch = true; }
    if (ch) await q('UPDATE posts SET seo = $1 WHERE id = $2', [JSON.stringify(seo), r.id]);
  }
  const row = await one<any>("SELECT value FROM settings WHERE key = 'seo'");
  if (row) {
    const v = j(row.value) || {};
    if (!v.defaultOgImage || v.defaultOgImage === '/logo.png') { v.defaultOgImage = '/og/default.png'; await q("UPDATE settings SET value = $1 WHERE key = 'seo'", [JSON.stringify(v)]); }
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_seo_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Old WordPress URLs on drdigitalads.com mapped to the new pages, so rankings and links carry over when the domain moves. */
const OLD_URLS: [string, string][] = [
  ['/digital-marketing', '/services'], ['/about-us', '/about'], ['/why-choose-us', '/about'], ['/contact-us', '/contact'],
  ['/digital-marketing-strategy-development', '/our-process'], ['/search-engine-optimization', '/services/seo'], ['/local-seo', '/services/local-seo'],
  ['/technical-seo', '/services/technical-seo'], ['/enterprise-seo-audit', '/services/seo-audit'], ['/pay-per-click', '/services/google-ads'],
  ['/search-engine-marketing', '/services/google-ads'], ['/lead-generation-services', '/services/lead-generation'], ['/social-media-marketing-2', '/services/social-media-marketing'],
  ['/social-media-marketing', '/services/social-media-marketing'], ['/social-media-management', '/services/facebook-instagram-management'], ['/link-building', '/services/off-page-seo'],
  ['/web-design-development', '/services/website-development'], ['/custom-web-design', '/services/website-development'], ['/ecommerce-marketing', '/services/ecommerce-marketing'],
  ['/ecommerce-seo', '/services/ecommerce-seo'], ['/shopify-seo', '/services/shopify-seo'], ['/shopify-web-design', '/services/shopify-development'],
  ['/ecommerce-website-design', '/services/ecommerce-website-development'], ['/shop', '/services'], ['/cart', '/'], ['/checkout', '/'], ['/my-account', '/login'],
  ['/courses', '/academy'], ['/courses/*', '/academy'], ['/course-category/*', '/academy'], ['/lesson/*', '/academy'], ['/lessons/*', '/academy'], ['/quizzes/*', '/academy'],
  ['/portfolio/*', '/portfolio'], ['/category_portfolio/*', '/portfolio'], ['/portfolio-category/*', '/portfolio'], ['/product/*', '/services'], ['/product-category/*', '/services'],
  ['/product-tag/*', '/services'], ['/team/*', '/team'], ['/author/*', '/about'], ['/events', '/'], ['/events/*', '/'], ['/feed', '/blog'], ['/category/*', '/blog'], ['/tag/*', '/blog'],
];
async function migrateRedirects() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_redirects_v1'])) return;
  for (const [from, to] of OLD_URLS) {
    if (!from.endsWith('/*') && (await one('SELECT id FROM pages WHERE slug = $1', [from.slice(1)]))) continue;
    await q('INSERT INTO redirects (id, from_path, to_path, code) VALUES ($1,$2,$3,301) ON CONFLICT (from_path) DO NOTHING', [newId('r_'), from, to]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_redirects_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

const CLIENT_LOGOS: [string, string][] = [
  ['the-mola', 'The Mola'], ['waheguru-travels', 'Waheguru Travels'], ['bhagwati-ayurved', 'Bhagwati Ayurved'], ['sungarner', 'SunGarner'],
  ['amat', 'Austin Medical Assistant Training'], ['kalki-fashion', 'Kalki Fashion'], ['delight-erp', 'Delight ERP'], ['astro-nupur', 'Astro Nupur'],
  ['safety-xpress', 'Safety Xpress'], ['gempundit', 'GemPundit'], ['sushiko', 'Sushiko'], ['yu-turn', 'Yu Turn Celebrations'],
  ['derma-with-me', 'Derma with Me'], ['synchrony', 'Synchrony'], ['im-powered', "I'm Powered"], ['super-vee', 'Super Vee South Africa'],
  ['karol-bagh-jewellers', 'Karol Bagh Jewellers'], ['naaz-by-nazia', 'Naaz by Nazia'],
];
const PARTNER_LOGOS: [string, string, string][] = [
  ['shopify-partner', 'Shopify Partner', 'partner-3-'], ['wix-partners', 'Wix Partners', 'partner-2-'], ['google-partner', 'Google Premier Partner', 'partner-1-'],
  ['meta-marketing-partner', 'Facebook Marketing Partner', 'partner-6-'], ['clutch', 'Clutch', 'partner-7-'], ['bing-ads', 'Bing Ads', 'partner-8-'],
];
/** Client logo slider and cleaned-up partner logos on the home page. Only replaces text-only logos and the original partner uploads. */
async function migrateLogos() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_logos_v1'])) return;
  const home = await one<any>("SELECT id, sections FROM pages WHERE slug = ''");
  if (home) {
    const secs: any[] = j(home.sections) || [];
    let changed = false;
    for (const sec of secs) {
      const items: any[] = sec.data?.items || [];
      if (sec.type === 'logos' && !items.some((x) => String(x.image || '').trim())) {
        sec.data = { ...sec.data, items: CLIENT_LOGOS.map(([f, name]) => ({ name, image: `/clients/${f}.webp` })) };
        changed = true;
      }
      if (sec.type === 'badges') {
        if (!items.some((x) => String(x.image || '').trim())) {
          sec.data = { ...sec.data, items: PARTNER_LOGOS.map(([f, title]) => ({ image: `/partners/${f}.webp`, title: '', subtitle: '', alt: title })) };
          changed = true;
        } else {
          for (const it of items) {
            const m = PARTNER_LOGOS.find(([, , prefix]) => String(it.image || '').includes('/media/' + prefix));
            if (m) { it.image = `/partners/${m[0]}.webp`; if (!it.title) it.alt = m[1]; changed = true; }
          }
        }
        if (!sec.data.title) { sec.data.title = 'Our partners & platforms'; changed = true; }
      }
    }
    if (changed) await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), home.id]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_logos_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Adds the Creative, Design & Video and PR & Media Marketing pages, their menu columns and Services hub sections. Pages the team already has are kept. */
async function migrateCreativePr() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_creative_pr_v1'])) return;
  const wanted = new Set(CREATIVE_PR.map((x) => 'services/' + x.slug));
  for (const p of buildPlanPages().filter((x) => wanted.has(x.slug))) {
    const secs: any[] = decorate(p.slug, JSON.parse(JSON.stringify(p.sections)));
    if (!secs.some((x) => x.type === 'split')) {
      const at = secs.findIndex((x) => x.type === 'steps');
      secs.splice(at >= 0 ? at + 1 : Math.max(secs.length - 1, 0), 0, { id: newId('s_'), type: 'split', data: whySection(themeFor(p.slug) || 'design') });
    }
    const seo = { ...p.seo, ogImage: `/og/${themeFor(p.slug) || 'default'}.png` };
    const row = await one<any>('SELECT id, sections FROM pages WHERE slug = $1', [p.slug]);
    if (!row) {
      await q('INSERT INTO pages (id, slug, kind, title, sections, seo, card, published, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
        [newId('p_'), p.slug, p.kind, p.title, JSON.stringify(secs), JSON.stringify(seo), JSON.stringify(p.card), true, p.sort]);
    } else if (p.slug === 'services/creative-design') {
      // The old page becomes the Creative Design pillar only if its hero was never edited.
      const hero = (j(row.sections) || []).find((x: any) => x.type === 'hero');
      if (hero?.data?.heading === 'Graphic design and ad creatives') {
        await q('UPDATE pages SET sections = $1, title = $2, seo = $3, card = $4 WHERE id = $5', [JSON.stringify(secs), p.title, JSON.stringify(seo), JSON.stringify(p.card), row.id]);
      }
    }
  }
  // Services mega menu: swap the old "Content & Brand" column for Creative and PR columns.
  const siteRow = await one<any>("SELECT value FROM settings WHERE key = 'site'");
  if (siteRow) {
    const site = j(siteRow.value);
    const svc = (site.nav || []).find((n: any) => n.url === '/services');
    if (svc?.columns && !svc.columns.some((c: any) => c.title === 'Creative & Video')) {
      const at = svc.columns.findIndex((c: any) => c.title === 'Content & Brand');
      const cols = NAV_CREATIVE_PR_COLUMNS();
      if (at >= 0) svc.columns.splice(at, 1, ...cols); else svc.columns.push(...cols);
      const g = svc.columns.findIndex((c: any) => c.title === 'Growth & Automation');
      if (g >= 0) svc.columns[g] = NAV_CONTENT_GROWTH();
      await q("UPDATE settings SET value = $1 WHERE key = 'site'", [JSON.stringify(site)]);
    }
  }
  // Services hub: add a section for each new group.
  const hub = await one<any>("SELECT id, sections FROM pages WHERE slug = 'services'");
  if (hub) {
    const secs: any[] = j(hub.sections) || [];
    if (!secs.some((x) => x.data?.eyebrow === CREATIVE_GROUP)) {
      const svcUrl = (slug: string) => `/services/${slug}`;
      const first = (t: string) => (t.split(/(?<=\.)\s/)[0] || t).replace(/\.*$/, '.');
      const add = CREATIVE_PR_GROUPS.map((g, i) => ({ id: newId('s_'), type: 'links', data: { bg: i % 2 ? 'light' : 'white', eyebrow: g.name, heading: g.name, text: g.intro, columns: '3',
        items: CREATIVE_PR.filter((x) => x.group === g.name).map((x) => ({ title: x.name, url: svcUrl(x.slug), text: first(x.sub), icon: x.icon })) } }));
      let at = secs.findIndex((x) => x.type === 'analyzerPromo');
      if (at < 0) { const c = secs.map((x) => x.type).lastIndexOf('cta'); at = c >= 0 ? c : secs.length; }
      secs.splice(at, 0, ...add);
      await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), hub.id]);
    }
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_creative_pr_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Client case studies: one page per client, a screenshot-card portfolio, and the case study hub and home page grids. Runs once; edited pages are left alone. */
async function migrateCaseStudies() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_case_studies_v1'])) return;
  for (const p of caseStudyPages()) {
    if (await one('SELECT id FROM pages WHERE slug = $1', [p.slug])) continue;
    const secs = decorate(p.slug, p.sections.map((s) => ({ id: newId('s_'), ...JSON.parse(JSON.stringify(s)) })));
    await q('INSERT INTO pages (id, slug, kind, title, sections, seo, card, published, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [newId('p_'), p.slug, p.kind, p.title, JSON.stringify(secs), JSON.stringify(p.seo), JSON.stringify(p.card), true, p.sort]);
  }
  const wrap = (type: string, data: any) => ({ id: newId('s_'), type, data });
  // Portfolio: replace the old placeholder gallery with real case study cards (only if it was never reworked).
  const port = await one<any>("SELECT id, sections FROM pages WHERE slug = 'portfolio'");
  if (port) {
    const secs: any[] = j(port.sections) || [];
    const gallery = secs.find((x) => x.type === 'gallery');
    const untouched = gallery && (gallery.data?.items || []).some((i: any) => i.title === 'Gempundit' && !String(i.image || '').trim());
    if (untouched) {
      const quotes = secs.find((x) => x.type === 'testimonials')?.data?.items || [];
      const next = decorate('portfolio', portfolioSections(quotes).map((s) => wrap(s.type, s.data)));
      await q("UPDATE pages SET sections = $1, title = 'Portfolio & Case Studies', seo = $2 WHERE id = $3",
        [JSON.stringify(next), JSON.stringify({ title: 'Portfolio & Case Studies', description: 'Case studies of websites, SEO, social media, Google & Meta Ads and branding work for clients in Australia, the USA and India.' }), port.id]);
    }
  }
  // Case studies hub: the "coming soon" note becomes the case study grid.
  const hub = await one<any>("SELECT id, sections FROM pages WHERE slug = 'case-studies'");
  if (hub) {
    const secs: any[] = j(hub.sections) || [];
    const soon = secs.findIndex((x) => x.type === 'richText' && x.data?.heading === 'More case studies coming soon');
    if (soon >= 0) {
      secs.splice(soon, 1);
      const at = Math.max(secs.findIndex((x) => x.type === 'hero') + 1, 0);
      secs.splice(at, 0, wrap('caseGrid', { bg: 'white', eyebrow: 'Client work', heading: 'Case studies', text: 'The brief, the channels and the work we delivered for each client.', featured: true, filters: true, items: caseCards() }));
      const cases = secs.find((x) => x.type === 'cases');
      if (cases) cases.data = { ...cases.data, bg: 'light', heading: 'More client results' };
      await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), hub.id]);
    }
  }
  // Home page: the "Recent projects" placeholder gallery becomes screenshot cards linking to the case studies.
  const home = await one<any>("SELECT id, sections FROM pages WHERE slug = ''");
  if (home) {
    const secs: any[] = j(home.sections) || [];
    const i = secs.findIndex((x) => x.type === 'gallery' && (x.data?.items || []).some((it: any) => it.title === 'Gempundit' && !String(it.image || '').trim()));
    if (i >= 0) {
      const d = secs[i].data || {};
      secs[i] = { id: secs[i].id, type: 'caseGrid', data: { bg: d.bg || 'white', eyebrow: d.eyebrow || 'Portfolio', heading: d.heading || "Recent projects we're proud of", text: '', featured: false, buttonText: 'View full portfolio →', buttonLink: '/portfolio', items: caseCards(undefined, 6) } };
      await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), home.id]);
    }
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_case_studies_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Second batch of case studies, the category filter on the portfolio, and the Referral Partner Program page and links. Runs once. */
async function migrateCasesV2() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_cases_v2'])) return;
  const pages = [...caseStudyPages(), royaltyPage()];
  for (const p of pages) {
    if (await one('SELECT id FROM pages WHERE slug = $1', [p.slug])) continue;
    const secs = decorate(p.slug, p.sections.map((s: any) => ({ id: newId('s_'), ...JSON.parse(JSON.stringify(s)) })));
    await q('INSERT INTO pages (id, slug, kind, title, sections, seo, card, published, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [newId('p_'), p.slug, p.kind, p.title, JSON.stringify(secs), JSON.stringify(p.seo), JSON.stringify(p.card), true, p.sort]);
  }
  // Grids that still list exactly the first seven case studies get the full list.
  const first = ['safety-xpress', 'astro-nupur', 'amat', 'derma-with-me', 'kalki-fashion', 'the-mola-fashion', 'naaz-by-nazia'].map((x) => `/case-studies/${x}`);
  for (const slug of ['portfolio', 'case-studies']) {
    const row = await one<any>('SELECT id, sections FROM pages WHERE slug = $1', [slug]);
    if (!row) continue;
    const secs: any[] = j(row.sections) || [];
    let changed = false;
    for (const s of secs) {
      const links = (s.type === 'caseGrid' ? s.data?.items || [] : []).map((i: any) => i.link);
      if (links.length === first.length && links.every((l: string, i: number) => l === first[i])) {
        s.data = { ...s.data, items: caseCards(), filters: true };
        changed = true;
      }
    }
    if (changed) await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), row.id]);
  }
  // Header (About menu) and footer (Company column) links to the referral program.
  const siteRow = await one<any>("SELECT value FROM settings WHERE key = 'site'");
  if (siteRow) {
    const site = j(siteRow.value);
    const link = { label: 'Royalty Program', url: '/royalty-program' };
    const about = (site.nav || []).find((n: any) => n.url === '/about');
    const col = about?.columns?.[0];
    if (col && !col.links.some((l: any) => l.url === link.url)) col.links.push(link);
    const company = (site.footerColumns || []).find((c: any) => c.title === 'Company');
    if (company && !company.links.some((l: any) => l.url === link.url)) {
      const at = company.links.findIndex((l: any) => l.url === '/contact');
      company.links.splice(at >= 0 ? at : company.links.length, 0, link);
    }
    await q("UPDATE settings SET value = $1 WHERE key = 'site'", [JSON.stringify(site)]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_cases_v2', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Dropshipping service pages under Marketplace (menu column + hub links) and a Royalty Program question in the home FAQ. Runs once. */
async function migrateDropshipping() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_drop_v1'])) return;
  for (const p of dropshippingPages()) {
    if (await one('SELECT id FROM pages WHERE slug = $1', [p.slug])) continue;
    const secs = decorate(p.slug, p.sections.map((x: any) => ({ id: newId('s_'), ...JSON.parse(JSON.stringify(x)) })));
    await q('INSERT INTO pages (id, slug, kind, title, sections, seo, card, published, sort) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9)',
      [newId('p_'), p.slug, p.kind, p.title, JSON.stringify(secs), JSON.stringify(p.seo), JSON.stringify(p.card), true, p.sort]);
  }
  const siteRow = await one<any>("SELECT value FROM settings WHERE key = 'site'");
  if (siteRow) {
    const site = j(siteRow.value);
    const mk = (site.nav || []).find((n: any) => n.url === '/marketplace');
    if (mk && Array.isArray(mk.columns) && !mk.columns.some((c: any) => c.title === 'Dropshipping')) mk.columns.push(DROP_NAV_COLUMN());
    const foot = (site.footerColumns || []).find((c: any) => c.title === 'Marketplace');
    if (foot && !foot.links.some((l: any) => l.url === '/marketplace/dropshipping')) foot.links.push({ label: 'Dropshipping', url: '/marketplace/dropshipping' });
    await q("UPDATE settings SET value = $1 WHERE key = 'site'", [JSON.stringify(site)]);
  }
  const hub = await one<any>("SELECT id, sections FROM pages WHERE slug = 'marketplace'");
  if (hub) {
    const secs: any[] = j(hub.sections) || [];
    if (!JSON.stringify(secs).includes('/marketplace/dropshipping')) {
      const at = secs.findIndex((x) => ['analyzerPromo', 'faq', 'cta', 'contact'].includes(x.type));
      secs.splice(at >= 0 ? at : secs.length, 0, { id: newId('s_'), type: 'links', data: { bg: 'white', eyebrow: 'New', heading: 'Dropshipping services', columns: '3',
        items: DROPSHIPPING.map((x) => ({ title: x.pillar ? 'Dropshipping Sales Partner' : x.name, url: `/marketplace/${x.slug}`, text: x.sub.split('. ')[0].replace(/\.$/, '') + '.', icon: x.icon })) } });
      await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), hub.id]);
    }
  }
  const home = await one<any>("SELECT id, sections FROM pages WHERE slug = ''");
  if (home) {
    const secs: any[] = j(home.sections) || [];
    const faq = secs.find((x) => x.type === 'faq');
    if (!faq) {
      const at = secs.findIndex((x) => x.type === 'cta');
      secs.splice(at >= 0 ? at : secs.length, 0, { id: newId('s_'), type: 'faq', data: { bg: 'white', heading: 'Frequently asked questions', items: HOME_FAQ.map((x) => ({ ...x })) } });
      await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), home.id]);
    } else if (!(faq.data?.items || []).some((i: any) => /royalty/i.test(i.q + i.a))) {
      faq.data.items = [...(faq.data.items || []), HOME_FAQ[HOME_FAQ.length - 1]];
      await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), home.id]);
    }
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_drop_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Home hero: show the growth dashboard illustration instead of the stats card (only if no image was chosen). Runs once. */
async function migrateHeroArt() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_heroart_v1'])) return;
  const home = await one<any>("SELECT id, sections FROM pages WHERE slug = ''");
  if (home) {
    const secs: any[] = j(home.sections) || [];
    const hero = secs.find((x) => x.type === 'hero');
    if (hero && !hero.data?.image && !hero.data?.visual) {
      hero.data.visual = 'growth';
      await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), home.id]);
    }
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_heroart_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Launch on drdigitalads.com: replace the temporary hostingersite address everywhere in stored content and settings. Runs once. */
async function migrateDomain() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_domain_v1'])) return;
  const OLD = /https?:\/\/(?:www\.)?youthful-sienna-goat-19\.hostingersite\.com/gi;
  const fix = (v: string) => v.replace(OLD, 'https://drdigitalads.com');
  for (const r of await q<any>('SELECT key, value FROM settings')) {
    const raw = typeof r.value === 'string' ? r.value : JSON.stringify(r.value);
    let next = fix(raw);
    if (r.key === 'seo') { const o = JSON.parse(next); if (!o.siteUrl || /hostingersite\.com/i.test(o.siteUrl)) o.siteUrl = 'https://drdigitalads.com'; next = JSON.stringify(o); }
    if (next !== raw) await q('UPDATE settings SET value = $1 WHERE key = $2', [next, r.key]);
  }
  for (const r of await q<any>('SELECT id, sections, seo, card FROM pages')) {
    const vals = [r.sections, r.seo, r.card].map((v) => (typeof v === 'string' ? v : JSON.stringify(v)));
    const fixed = vals.map(fix);
    if (fixed.some((v, i) => v !== vals[i])) await q('UPDATE pages SET sections = $1, seo = $2, card = $3 WHERE id = $4', [...fixed, r.id]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_domain_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Long-form blog posts (where a post still has its original short body) and facts-only "At a glance" boxes on case studies. Runs once. */
async function migrateLaunchContent() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_launch_v1'])) return;
  for (const p of SEED_POSTS) {
    const long = LONG_POSTS[p.slug];
    if (!long) continue;
    const row = await one<any>('SELECT id, body FROM posts WHERE slug = $1', [p.slug]);
    if (row && String(row.body || '').trim() === String(p.body).trim()) await q('UPDATE posts SET body = $1 WHERE id = $2', [long, row.id]);
  }
  for (const c of CASE_STUDIES) {
    const row = await one<any>('SELECT id, sections FROM pages WHERE slug = $1', [`case-studies/${c.slug}`]);
    if (!row) continue;
    const secs: any[] = j(row.sections) || [];
    const ov = secs.find((x) => x.type === 'caseOverview');
    if (ov && !(ov.data?.results || []).some((r: any) => String(r.value || '').trim())) {
      ov.data = { ...ov.data, resultsHeading: GLANCE_HEADING, resultsNote: GLANCE_NOTE, results: caseGlance(c) };
      await q('UPDATE pages SET sections = $1 WHERE id = $2', [JSON.stringify(secs), row.id]);
    }
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_launch_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Pre-launch copy check: soften two lines on the home page that read like guarantees. Runs once. */
async function migrateCopyFixes() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_copy_v1'])) return;
  const swaps: [string, string][] = [
    ["We get you into Google's local 3-pack and keep you there.", "We work to get you into Google's local 3-pack and help you stay there."],
    ['Google and Meta Ads tuned daily for the lowest cost per lead.', 'Google and Meta Ads managed to lower your cost per lead.'],
  ];
  for (const r of await q<any>('SELECT id, sections FROM pages')) {
    const before = JSON.stringify(j(r.sections)); let after = before;
    for (const [a, b] of swaps) after = after.split(JSON.stringify(a).slice(1, -1)).join(JSON.stringify(b).slice(1, -1));
    if (after !== before) await q('UPDATE pages SET sections = $1 WHERE id = $2', [after, r.id]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_copy_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Gstar Infotech as parent company: linked copyright line, Gstar WhatsApp button, and the Noida office number. Runs once. */
async function migrateGstar() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_gstar_v1'])) return;
  const row = await one<any>("SELECT value FROM settings WHERE key = 'site'");
  if (row) {
    const site = j(row.value);
    const india = (site.offices || []).find((o: any) => /india/i.test(o.label || ''));
    if (india) india.phone = '+91 84470 43235';
    if (!site.copyright || /^© \{year\} Dr\. Digital Ads\. All rights reserved\.$/.test(site.copyright)) site.copyright = '© {year} Dr. Digital Ads, a Gstar Infotech company. All rights reserved.';
    if (!site.parentCompany) site.parentCompany = { name: 'Gstar Infotech', url: 'https://gstarinfotech.com/' };
    if (!site.whatsapp) site.whatsapp = { number: '+91-922-032-6611', label: 'Chat on WhatsApp', message: 'Hi Gstar Infotech, I found you on the Dr. Digital Ads website and would like to know more.' };
    await q("UPDATE settings SET value = $1 WHERE key = 'site'", [JSON.stringify(site)]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_gstar_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** The referral program is called the Royalty Program: new slug and wording, old URL redirects. Runs once. */
const ROYALTY_SWAPS: [string, string][] = [
  ['Referral Partner Program', 'Royalty Program'], ['Referral program FAQs', 'Royalty Program FAQs'], ['Become a referral partner', 'Join the Royalty Program'],
  ['Referral partner application', 'Royalty Program application'], ['Referral Program', 'Royalty Program'], ['/referral-program', '/royalty-program'],
];
const royaltyText = (t: string) => ROYALTY_SWAPS.reduce((acc, [a, b]) => acc.split(a).join(b), t);
async function migrateRoyalty() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_royalty_v1'])) return;
  const old = await one<any>("SELECT id, title, sections, seo FROM pages WHERE slug = 'referral-program'");
  if (old && !(await one("SELECT id FROM pages WHERE slug = 'royalty-program'"))) {
    await q("UPDATE pages SET slug = 'royalty-program', title = $1, sections = $2, seo = $3 WHERE id = $4",
      [royaltyText(old.title), royaltyText(JSON.stringify(j(old.sections))), royaltyText(JSON.stringify(j(old.seo))), old.id]);
  }
  await q("INSERT INTO redirects (id, from_path, to_path, code) VALUES ($1, '/referral-program', '/royalty-program', 301) ON CONFLICT (from_path) DO NOTHING", [newId('r_')]);
  const siteRow = await one<any>("SELECT value FROM settings WHERE key = 'site'");
  if (siteRow) {
    const before = JSON.stringify(j(siteRow.value)); const after = royaltyText(before);
    if (after !== before) await q("UPDATE settings SET value = $1 WHERE key = 'site'", [after]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_royalty_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** Sitewide phone numbers: USA +1 302-520-2346 and India +91 92123 89139 everywhere (settings, pages, posts). Runs once. */
const PHONE_SWAPS: [RegExp, string][] = [
  [/\+1[ -]?213[ .-]?761[ .-]?1446/g, '+1 302-520-2346'], [/\+?12137611446/g, '+13025202346'], [/\(?213\)?[ .-]?761[ .-]?1446/g, '302-520-2346'],
];
const swapPhones = (t: string) => PHONE_SWAPS.reduce((acc, [re, to]) => acc.replace(re, to), t);
async function migratePhones() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_phones_v1'])) return;
  for (const r of await q<any>('SELECT key, value FROM settings')) {
    const before = JSON.stringify(r.value); const after = swapPhones(before);
    if (after !== before) await q('UPDATE settings SET value = $1 WHERE key = $2', [after, r.key]);
  }
  for (const r of await q<any>('SELECT id, sections, seo FROM pages')) {
    const a = JSON.stringify(r.sections), b = JSON.stringify(r.seo);
    const a2 = swapPhones(a), b2 = swapPhones(b);
    if (a2 !== a || b2 !== b) await q('UPDATE pages SET sections = $1, seo = $2 WHERE id = $3', [a2, b2, r.id]);
  }
  for (const r of await q<any>('SELECT id, body, excerpt FROM posts')) {
    const body = swapPhones(r.body || ''), ex = swapPhones(r.excerpt || '');
    if (body !== (r.body || '') || ex !== (r.excerpt || '')) await q('UPDATE posts SET body = $1, excerpt = $2 WHERE id = $3', [body, ex, r.id]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_phones_v1', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}

/** One-time content updates for sites seeded before a change. Each runs once and never undoes later admin edits. */
async function migrate() {
  if (await one('SELECT key FROM settings WHERE key = $1', ['mig_merge_tools'])) return;
  const row = await one<any>("SELECT value FROM settings WHERE key = 'site'");
  if (row) {
    const site = j(row.value);
    // The AI Website Checker is now part of the analyzer: drop its links and rename the analyzer link
    const fix = (list: any[]) => (list || []).filter((n: any) => n.url !== '/ai-website-checker').map((n: any) => (n.url === '/seo-analyzer' && /seo analyzer/i.test(n.label) ? { ...n, label: 'Free Website Analyzer' } : n));
    if (Array.isArray(site.nav)) site.nav = fix(site.nav);
    for (const col of site.footerColumns || []) col.links = fix(col.links);
    await q("UPDATE settings SET value = $1 WHERE key = 'site'", [JSON.stringify(site)]);
  }
  await q("INSERT INTO settings (key, value) VALUES ('mig_merge_tools', 'true'::jsonb) ON CONFLICT (key) DO NOTHING");
}
export function ensureSeed() {
  if (!g.__ddaSeed) g.__ddaSeed = seed().catch((e) => { g.__ddaSeed = undefined; throw e; });
  return g.__ddaSeed;
}

export const getSettings = cache(async () => {
  await ensureSeed();
  const rows = await q<any>("SELECT key, value FROM settings WHERE key IN ('site','seo','code')");
  const m = Object.fromEntries(rows.map((r) => [r.key, j(r.value)]));
  return {
    site: { ...SEED_SITE, ...(m.site || {}) } as SiteSettings,
    seo: { ...SEED_SEO, ...(m.seo || {}) } as SeoSettings,
    code: { ...SEED_CODE, ...(m.code || {}) } as CodeSettings,
  };
});

export async function saveSetting(key: 'site' | 'seo' | 'code', value: unknown) {
  await q('INSERT INTO settings (key, value) VALUES ($1,$2) ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value', [key, JSON.stringify(value)]);
}

const mapPage = (r: any): PageRow => ({ ...r, sections: j(r.sections) || [], seo: j(r.seo) || {}, card: j(r.card) || {} });
const mapPost = (r: any): PostRow => ({ ...r, seo: j(r.seo) || {}, published_at: r.published_at instanceof Date ? r.published_at.toISOString().slice(0, 10) : String(r.published_at).slice(0, 10) });

export const getPage = cache(async (slug: string, includeDrafts = false) => {
  await ensureSeed();
  const r = await one<any>(`SELECT * FROM pages WHERE slug = $1 ${includeDrafts ? '' : 'AND published = true'}`, [slug]);
  return r ? mapPage(r) : null;
});
export async function getPageById(id: string) {
  const r = await one<any>('SELECT * FROM pages WHERE id = $1', [id]);
  return r ? mapPage(r) : null;
}
export async function listPages() {
  await ensureSeed();
  return (await q<any>('SELECT * FROM pages ORDER BY kind, sort, title')).map(mapPage);
}
/** Paths of draft pages: menus and footers hide links to them until they are published. */
export const getDraftPaths = cache(async () => {
  await ensureSeed();
  return new Set((await q<any>('SELECT slug FROM pages WHERE published = false')).map((r) => '/' + r.slug));
});
const norm = (u: string) => (u.split(/[?#]/)[0].replace(/\/+$/, '') || '/');
export async function visibleLink(url: string) {
  if (!url.startsWith('/')) return true;
  return !(await getDraftPaths()).has(norm(url));
}

export const listServices = cache(async () => {
  await ensureSeed();
  return (await q<any>("SELECT * FROM pages WHERE kind = 'service' AND published = true ORDER BY sort, title")).map(mapPage);
});

export const listPosts = cache(async (opts: { limit?: number; includeDrafts?: boolean } = {}) => {
  await ensureSeed();
  const rows = await q<any>(`SELECT * FROM posts ${opts.includeDrafts ? '' : "WHERE status = 'published' AND published_at <= CURRENT_DATE"} ORDER BY featured DESC, published_at DESC LIMIT $1`, [opts.limit ?? 500]);
  return rows.map(mapPost);
});
export const getPost = cache(async (slug: string, includeDrafts = false) => {
  await ensureSeed();
  const r = await one<any>(`SELECT * FROM posts WHERE slug = $1 ${includeDrafts ? '' : "AND status = 'published'"}`, [slug]);
  return r ? mapPost(r) : null;
});
export async function getPostById(id: string) {
  const r = await one<any>('SELECT * FROM posts WHERE id = $1', [id]);
  return r ? mapPost(r) : null;
}

export async function findRedirect(path: string) {
  let r = await one<any>('SELECT id, to_path, code FROM redirects WHERE from_path = $1', [path]);
  if (!r) {
    // Prefix rules such as /courses/* catch every old URL under a folder (longest prefix wins).
    r = await one<any>("SELECT id, to_path, code FROM redirects WHERE from_path LIKE '%/*' AND $1 LIKE (left(from_path, length(from_path) - 1) || '%') ORDER BY length(from_path) DESC LIMIT 1", [path]);
  }
  if (r) await q('UPDATE redirects SET hits = hits + 1 WHERE id = $1', [r.id]);
  return r as { to_path: string; code: number } | null;
}

/** Turns relative paths into absolute URLs for metadata (OG images, canonicals). */
export function absUrl(siteUrl: string, path?: string | null) {
  if (!path) return undefined;
  if (/^https?:\/\//.test(path)) return path;
  return siteUrl.replace(/\/$/, '') + (path.startsWith('/') ? path : '/' + path);
}

export function slugify(s: string) {
  return s.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9/]+/g, '-').replace(/\/{2,}/g, '/').replace(/^[-/]+|[-/]+$/g, '').slice(0, 120);
}
