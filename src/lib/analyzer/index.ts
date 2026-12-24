import 'server-only';
import * as cheerio from 'cheerio';
import { normalizeUrl, safeFetch } from '../ssrf';
import { runPageSpeed } from './pagespeed';
import { getBacklinkData, locationName } from './dataforseo';
import { getTrafficEstimates, getTranco, marketSignals } from './traffic';
import { collectDetails } from './details';
import { areaResults } from './areas';
import { CATEGORY_LABELS, type AnalysisResult, type Category, type Check, type Metric, type Status } from './types';

const fmt = (n: number) => n.toLocaleString('en-US');
const sec = (ms: number) => (ms / 1000).toFixed(1) + ' s';
const plural = (n: number, w: string) => `${n} ${w}${n === 1 ? '' : 's'}`;

export interface AnalyzeInput {
  url: string;
  keyword?: string | null;
  location?: string;
}

export async function analyze(input: AnalyzeInput): Promise<AnalysisResult> {
  const start = normalizeUrl(input.url);
  const keyword = input.keyword?.trim().toLowerCase() || null;
  const loc = input.location || 'US';
  const checks: Check[] = [];
  const add = (c: Check) => checks.push(c);

  // ---------- 1. Fetch the page ----------
  const page = await safeFetch(start, { timeoutMs: 20000 });
  const final = new URL(page.url);
  const host = final.hostname;
  const origin = final.origin;
  const $ = cheerio.load(page.body);
  const html = page.body;

  // Run slow external lookups in parallel while we check the page
  const psiPromise = Promise.allSettled([runPageSpeed(page.url, 'mobile'), runPageSpeed(page.url, 'desktop')]);
  const blPromise = getBacklinkData(host, loc);
  const trafficPromise = Promise.all([getTrafficEstimates(host).catch(() => undefined), getTranco(host)]);

  // ---------- 2. Technical ----------
  const ok = page.status >= 200 && page.status < 300;
  add({
    id: 'status', category: 'technical', weight: 5, title: ok ? 'Page loads correctly' : `Page returns an error (HTTP ${page.status})`,
    status: ok ? 'pass' : 'fail', found: `The page returned HTTP ${page.status}.`,
    why: 'Google can only index pages that load with a 200 status.', fix: ok ? 'No action needed.' : 'Make sure the page returns HTTP 200.',
  });

  const isHttps = final.protocol === 'https:';
  add({
    id: 'https', category: 'technical', weight: 4, title: isHttps ? 'Website uses HTTPS' : 'Website does not use HTTPS',
    status: isHttps ? 'pass' : 'fail', found: isHttps ? 'The page is served securely over HTTPS.' : 'The page is served over plain HTTP.',
    why: 'Browsers mark HTTP sites as "Not secure", which costs trust and enquiries. HTTPS is also a Google ranking signal.',
    fix: isHttps ? 'No action needed.' : 'Install an SSL certificate and redirect all HTTP pages to HTTPS.',
  });

  if (isHttps) {
    try {
      const httpRes = await safeFetch(`http://${host}${final.pathname}`, { timeoutMs: 10000, maxBytes: 200_000 });
      const redirected = httpRes.url.startsWith('https://');
      add({
        id: 'http-redirect', category: 'technical', weight: 3, title: redirected ? 'HTTP redirects to HTTPS' : 'HTTP version does not redirect to HTTPS',
        status: redirected ? 'pass' : 'warn', found: redirected ? 'http:// requests are redirected to the secure version.' : 'The http:// version of the page loads without redirecting to https://.',
        why: 'Two versions of the same page split your ranking signals and can show visitors an insecure page.',
        fix: redirected ? 'No action needed.' : 'Add a permanent (301) redirect from HTTP to HTTPS for all pages.',
      });
    } catch {
      /* http version unreachable: not counted */
    }
  }

  if (page.redirects.length > 1) {
    add({
      id: 'redirect-chain', category: 'technical', weight: 2, title: `Redirect chain of ${page.redirects.length} hops`, status: 'warn',
      found: `Your address goes through ${page.redirects.length} redirects before the page loads.`,
      why: 'Each redirect adds load time and can dilute link value.', fix: 'Redirect straight to the final URL in a single step.',
    });
  }

  const metaRobots = ($('meta[name="robots"]').attr('content') || '').toLowerCase();
  const xRobots = (page.headers.get('x-robots-tag') || '').toLowerCase();
  const noindex = metaRobots.includes('noindex') || xRobots.includes('noindex');
  add({
    id: 'indexable', category: 'technical', weight: 5, title: noindex ? 'Page is blocked from Google (noindex)' : 'Page can be indexed by Google',
    status: noindex ? 'fail' : 'pass', found: noindex ? `A "noindex" instruction was found (${metaRobots ? 'meta robots tag' : 'X-Robots-Tag header'}).` : 'No noindex instruction found.',
    why: 'A noindex page will not appear in Google at all.', fix: noindex ? 'Remove the noindex instruction if this page should rank.' : 'No action needed.',
  });

  // robots.txt + sitemap
  let robotsTxt = '';
  let robotsOk = false;
  try {
    const r = await safeFetch(`${origin}/robots.txt`, { timeoutMs: 10000, maxBytes: 500_000 });
    robotsOk = r.status === 200 && !/<html/i.test(r.body.slice(0, 500));
    robotsTxt = robotsOk ? r.body : '';
  } catch { /* ignore */ }
  const blocksAll = robotsBlocksAll(robotsTxt);
  add({
    id: 'robots', category: 'technical', weight: blocksAll ? 5 : 2,
    title: !robotsOk ? 'robots.txt is missing' : blocksAll ? 'robots.txt blocks the whole website' : 'robots.txt found',
    status: !robotsOk ? 'warn' : blocksAll ? 'fail' : 'pass',
    found: !robotsOk ? `No robots.txt file at ${origin}/robots.txt.` : blocksAll ? 'robots.txt contains "Disallow: /" for all crawlers.' : 'A valid robots.txt file exists.',
    why: 'robots.txt tells search engines what they may crawl and where your sitemap is.',
    fix: !robotsOk ? 'Add a robots.txt file that links to your XML sitemap.' : blocksAll ? 'Remove "Disallow: /" unless the site is intentionally hidden.' : 'No action needed.',
  });

  const sitemapUrls = [...robotsTxt.matchAll(/^\s*sitemap:\s*(\S+)/gim)].map((m) => m[1]);
  if (!sitemapUrls.length) sitemapUrls.push(`${origin}/sitemap.xml`, `${origin}/sitemap_index.xml`);
  let sitemapFound: string | null = null;
  let sitemapCount = 0;
  let sitemapIsIndex = false;
  for (const sm of sitemapUrls.slice(0, 3)) {
    try {
      const r = await safeFetch(sm, { timeoutMs: 12000, maxBytes: 8_000_000 });
      if (r.status === 200 && /<(urlset|sitemapindex)/i.test(r.body)) {
        sitemapFound = r.url;
        sitemapIsIndex = /<sitemapindex/i.test(r.body);
        sitemapCount = (r.body.match(/<loc>/gi) || []).length;
        break;
      }
    } catch { /* try next */ }
  }
  add({
    id: 'sitemap', category: 'technical', weight: 3, title: sitemapFound ? 'XML sitemap found' : 'XML sitemap not found',
    status: sitemapFound ? 'pass' : 'warn',
    found: sitemapFound
      ? `${sitemapFound} lists ${fmt(sitemapCount)} ${sitemapIsIndex ? 'sub-sitemaps' : 'URLs'}.`
      : 'No sitemap in robots.txt, /sitemap.xml or /sitemap_index.xml.',
    why: 'A sitemap helps Google discover and index all your important pages faster.',
    fix: sitemapFound ? 'No action needed.' : 'Create an XML sitemap and add it to robots.txt and Google Search Console.',
  });

  const canonical = $('link[rel="canonical"]').attr('href');
  let canonicalAbs: string | null = null;
  try { canonicalAbs = canonical ? new URL(canonical, page.url).toString() : null; } catch { canonicalAbs = null; }
  const canonicalElsewhere = canonicalAbs && canonicalAbs.replace(/\/$/, '') !== page.url.replace(/\/$/, '');
  add({
    id: 'canonical', category: 'technical', weight: 2,
    title: !canonicalAbs ? 'No canonical tag' : canonicalElsewhere ? 'Canonical tag points to another URL' : 'Canonical tag is set',
    status: !canonicalAbs ? 'warn' : canonicalElsewhere ? 'warn' : 'pass',
    found: !canonicalAbs ? 'The page has no rel="canonical" tag.' : `Canonical: ${canonicalAbs}`,
    why: 'The canonical tag tells Google which version of a page to rank and prevents duplicate-content issues.',
    fix: !canonicalAbs ? 'Add a self-referencing canonical tag.' : canonicalElsewhere ? 'Check this is intended; otherwise point the canonical to this page.' : 'No action needed.',
  });

  const lang = $('html').attr('lang');
  add({
    id: 'lang', category: 'technical', weight: 1, title: lang ? `Language is declared (${lang})` : 'Page language is not declared',
    status: lang ? 'pass' : 'warn', found: lang ? `<html lang="${lang}">` : 'The <html> tag has no lang attribute.',
    why: 'Helps search engines and screen readers understand the language of your content.', fix: lang ? 'No action needed.' : 'Add lang="en" (or your language) to the <html> tag.',
  });

  // links
  const internal = new Set<string>();
  const internalList: { url: string; text: string }[] = [];
  const externalList: { url: string; text: string; nofollow: boolean }[] = [];
  const extSeen = new Set<string>();
  $('a[href]').each((_, a) => {
    const h = $(a).attr('href') || '';
    if (/^(mailto:|tel:|javascript:|#)/i.test(h)) return;
    const text = ($(a).text() || $(a).attr('aria-label') || $(a).find('img').attr('alt') || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    try {
      const u = new URL(h, page.url);
      u.hash = '';
      if (u.hostname.replace(/^www\./, '') === host.replace(/^www\./, '')) {
        if (!internal.has(u.toString())) { internal.add(u.toString()); internalList.push({ url: u.toString(), text }); }
      } else if (!extSeen.has(u.toString())) {
        extSeen.add(u.toString());
        externalList.push({ url: u.toString(), text, nofollow: /nofollow|sponsored|ugc/i.test($(a).attr('rel') || '') });
      }
    } catch { /* ignore */ }
  });
  const external = externalList.length;
  const sample = [...internal].filter((u) => u !== page.url).slice(0, 25);
  const broken: string[] = [];
  for (let i = 0; i < sample.length; i += 5) {
    const batch = sample.slice(i, i + 5);
    const res = await Promise.allSettled(batch.map((u) => safeFetch(u, { timeoutMs: 10000, maxBytes: 50_000 })));
    res.forEach((r, j) => {
      if (r.status === 'fulfilled' && r.value.status >= 400) broken.push(`${new URL(batch[j]).pathname} (${r.value.status})`);
    });
  }
  if (sample.length) {
    add({
      id: 'broken-links', category: 'technical', weight: 4,
      title: broken.length ? `${plural(broken.length, 'broken internal link')}` : 'No broken internal links found',
      status: broken.length ? 'fail' : 'pass',
      found: broken.length ? `Checked ${sample.length} internal links; broken: ${broken.slice(0, 6).join(', ')}${broken.length > 6 ? '…' : ''}.` : `Checked ${sample.length} internal links from this page; all loaded.`,
      why: 'Broken links waste crawl budget and send visitors to dead ends.',
      fix: broken.length ? 'Update these links or add 301 redirects to the right pages.' : 'No action needed.',
    });
  }

  if (isHttps) {
    const insecure = $('img[src^="http:"], script[src^="http:"], link[rel="stylesheet"][href^="http:"], iframe[src^="http:"]').length;
    if (insecure) add({
      id: 'mixed', category: 'technical', weight: 3, title: `${plural(insecure, 'insecure resource')} on an HTTPS page`, status: 'warn',
      found: `${insecure} images, scripts or styles load over http://.`, why: 'Browsers may block them or show a "Not secure" warning.', fix: 'Load all resources over https://.',
    });
  }

  const favicon = $('link[rel~="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]').length > 0;
  add({
    id: 'favicon', category: 'technical', weight: 1, title: favicon ? 'Favicon is set' : 'No favicon found',
    status: favicon ? 'pass' : 'warn', found: favicon ? 'A favicon (site icon) is linked in the page.' : 'No <link rel="icon"> found in the page.',
    why: 'Google shows your favicon next to your result on mobile; a missing icon looks unprofessional.', fix: favicon ? 'No action needed.' : 'Add a square favicon (at least 48×48 px) and link it in the <head>.',
  });

  const charset = $('meta[charset]').length > 0 || /charset=/i.test($('meta[http-equiv="Content-Type" i]').attr('content') || '') || /charset=/i.test(page.headers.get('content-type') || '');
  add({
    id: 'charset', category: 'technical', weight: 1, title: charset ? 'Character encoding is declared' : 'Character encoding is not declared',
    status: charset ? 'pass' : 'warn', found: charset ? 'The page declares its character set.' : 'No charset in a meta tag or the Content-Type header.',
    why: 'Without it, some browsers can show broken characters.', fix: charset ? 'No action needed.' : 'Add <meta charset="utf-8"> as the first tag in <head>.',
  });

  const enc = (page.headers.get('content-encoding') || '').toLowerCase();
  const compressed = /gzip|br|deflate|zstd/.test(enc);
  add({
    id: 'compression', category: 'performance', weight: 2, title: compressed ? `Text compression is on (${enc})` : 'Text compression is off',
    status: compressed ? 'pass' : 'warn', found: compressed ? `The server sends the page compressed with ${enc}.` : 'The HTML was sent without gzip or Brotli compression.',
    why: 'Compression makes pages download several times faster, especially on mobile data.', fix: compressed ? 'No action needed.' : 'Turn on gzip or Brotli compression on your server or CDN.',
  });

  if (isHttps) {
    const hsts = !!page.headers.get('strict-transport-security');
    const nosniff = (page.headers.get('x-content-type-options') || '').toLowerCase() === 'nosniff';
    const frame = !!page.headers.get('x-frame-options') || /frame-ancestors/i.test(page.headers.get('content-security-policy') || '');
    const missing = [!hsts && 'Strict-Transport-Security', !nosniff && 'X-Content-Type-Options', !frame && 'X-Frame-Options'].filter(Boolean) as string[];
    add({
      id: 'security-headers', category: 'technical', weight: 2,
      title: missing.length ? `${plural(missing.length, 'security header')} missing` : 'Key security headers are set',
      status: missing.length === 0 ? 'pass' : missing.length >= 3 ? 'warn' : 'warn',
      found: missing.length ? `Missing: ${missing.join(', ')}.` : 'Strict-Transport-Security, X-Content-Type-Options and X-Frame-Options are present.',
      why: 'These headers protect visitors from downgrade and click-jacking attacks and are a sign of a well-maintained site.',
      fix: missing.length ? 'Ask your developer or host to add the missing headers.' : 'No action needed.',
    });
  }

  const path = final.pathname;
  const badUrl = path.length > 100 || /[A-Z]/.test(path) || /_/.test(path) || /\.(php|aspx?)\?/i.test(page.url);
  if (path !== '/') add({
    id: 'url', category: 'onpage', weight: 1, title: badUrl ? 'URL could be cleaner' : 'URL is short and clean',
    status: badUrl ? 'warn' : 'pass', found: `Path: ${path.slice(0, 120)}`,
    why: 'Short, lowercase URLs with hyphens are easier to read, share and rank.', fix: badUrl ? 'Use short lowercase words separated by hyphens.' : 'No action needed.',
  });

  // ---------- 3. On-page ----------
  const title = $('title').first().text().trim();
  add({
    id: 'title', category: 'onpage', weight: 4,
    title: !title ? 'Title tag is missing' : title.length > 60 ? 'Title is too long' : title.length < 30 ? 'Title is too short' : 'Title length is good',
    status: !title ? 'fail' : title.length > 60 || title.length < 30 ? 'warn' : 'pass',
    found: title ? `"${title}" (${title.length} characters)` : 'No <title> tag found.',
    why: 'The title is the clickable headline in Google results and one of the strongest on-page ranking signals.',
    fix: !title ? 'Add a unique 50–60 character title with your main service and location.' : title.length > 60 ? 'Shorten to about 50–60 characters so it is not cut off in results.' : title.length < 30 ? 'Expand to 50–60 characters with your main keyword and brand.' : 'No action needed.',
  });

  const desc = ($('meta[name="description"]').attr('content') || '').trim();
  add({
    id: 'description', category: 'onpage', weight: 3,
    title: !desc ? 'Meta description is missing' : desc.length > 160 ? 'Meta description is too long' : desc.length < 70 ? 'Meta description is too short' : 'Meta description length is good',
    status: !desc ? 'fail' : desc.length > 160 || desc.length < 70 ? 'warn' : 'pass',
    found: desc ? `${desc.length} characters: "${desc.slice(0, 120)}${desc.length > 120 ? '…' : ''}"` : 'No meta description tag found.',
    why: 'Without a good description Google writes its own snippet, which often gets fewer clicks.',
    fix: !desc ? 'Add a 140–160 character description with a clear benefit and call to action.' : desc.length > 160 ? 'Trim to 140–160 characters.' : desc.length < 70 ? 'Expand to 140–160 characters.' : 'No action needed.',
  });

  const h1s = $('h1').map((_, e) => $(e).text().replace(/\s+/g, ' ').trim()).get().filter(Boolean);
  add({
    id: 'h1', category: 'onpage', weight: 3,
    title: h1s.length === 0 ? 'No H1 heading' : h1s.length > 1 ? `${h1s.length} H1 headings on one page` : 'One clear H1 heading',
    status: h1s.length === 0 ? 'fail' : h1s.length > 1 ? 'warn' : 'pass',
    found: h1s.length ? h1s.slice(0, 3).map((h) => `"${h.slice(0, 70)}"`).join(', ') : 'No <h1> found on the page.',
    why: 'One clear H1 tells Google and visitors what the page is about.',
    fix: h1s.length === 0 ? 'Add one H1 that includes your main keyword.' : h1s.length > 1 ? 'Keep one H1 and change the others to H2.' : 'No action needed.',
  });

  const h2 = $('h2').length;
  add({
    id: 'h2', category: 'onpage', weight: 1, title: h2 ? `${plural(h2, 'H2 subheading')} found` : 'No H2 subheadings',
    status: h2 ? 'pass' : 'warn', found: `${h2} <h2> headings.`, why: 'Subheadings make content easier to scan for people and search engines.',
    fix: h2 ? 'No action needed.' : 'Break the content into sections with H2 subheadings.',
  });

  const levels = $('h1, h2, h3, h4, h5, h6').map((_, e) => Number(((e as any).tagName || (e as any).name || 'h0').slice(1))).get().filter(Boolean);
  let skip: string | null = null;
  for (let i = 1; i < levels.length; i++) if (levels[i] - levels[i - 1] > 1) { skip = `H${levels[i - 1]} to H${levels[i]}`; break; }
  if (levels.length > 1) add({
    id: 'heading-order', category: 'onpage', weight: 1, title: skip ? 'Heading levels skip a step' : 'Heading structure is in order',
    status: skip ? 'warn' : 'pass', found: skip ? `The page jumps from ${skip}.` : `${levels.length} headings in a logical order.`,
    why: 'A clean heading outline helps Google and screen readers understand the page structure.', fix: skip ? 'Use heading levels in order (H2 under H1, H3 under H2).' : 'No action needed.',
  });

  const imgs = $('img');
  const noAlt = imgs.filter((_, e) => !($(e).attr('alt') || '').trim()).length;
  if (imgs.length) add({
    id: 'alt', category: 'onpage', weight: 2,
    title: noAlt ? `${noAlt} of ${imgs.length} images have no alt text` : 'All images have alt text',
    status: noAlt === 0 ? 'pass' : noAlt / imgs.length > 0.5 ? 'fail' : 'warn',
    found: `${imgs.length} images on the page, ${noAlt} without alt text.`,
    why: 'Alt text helps your images appear in Google Images and makes the site accessible.',
    fix: noAlt ? 'Add a short, descriptive alt text to every meaningful image.' : 'No action needed.',
  });

  add({
    id: 'internal-links', category: 'onpage', weight: 2,
    title: internal.size < 3 ? 'Very few internal links' : `${internal.size} internal links`,
    status: internal.size < 3 ? 'warn' : 'pass', found: `${internal.size} unique internal links and ${external} external links on this page.`,
    why: 'Internal links help Google find your pages and pass authority to your key services.',
    fix: internal.size < 3 ? 'Link to your main service pages from this page.' : 'No action needed.',
  });

  const og = !!$('meta[property="og:title"]').attr('content') && !!$('meta[property="og:image"]').attr('content');
  add({
    id: 'og', category: 'onpage', weight: 1, title: og ? 'Social sharing tags are set' : 'Social sharing tags are missing',
    status: og ? 'pass' : 'warn', found: og ? 'og:title and og:image are present.' : 'og:title and/or og:image are missing.',
    why: 'These control how your link looks when shared on Facebook, LinkedIn and WhatsApp.', fix: og ? 'No action needed.' : 'Add Open Graph title, description and image tags.',
  });

  if (keyword) {
    const inTitle = title.toLowerCase().includes(keyword);
    const inH1 = h1s.some((h) => h.toLowerCase().includes(keyword));
    const inDesc = desc.toLowerCase().includes(keyword);
    const hits = [inTitle, inH1, inDesc].filter(Boolean).length;
    add({
      id: 'keyword', category: 'onpage', weight: 3, title: hits === 3 ? `"${keyword}" is well placed` : `"${keyword}" is missing from key places`,
      status: hits === 3 ? 'pass' : hits === 0 ? 'fail' : 'warn',
      found: `Title: ${inTitle ? 'yes' : 'no'} · H1: ${inH1 ? 'yes' : 'no'} · Meta description: ${inDesc ? 'yes' : 'no'}.`,
      why: 'Using your main keyword in the title, H1 and description tells Google exactly what you want to rank for.',
      fix: hits === 3 ? 'No action needed.' : 'Use the keyword naturally in the missing places.',
    });
  }

  // ---------- 4. Content & AI readiness ----------
  const $text = cheerio.load(html);
  $text('script, style, noscript, svg, nav, footer, header').remove();
  const words = $text('body').text().replace(/\s+/g, ' ').trim().split(' ').filter((w) => /\w/.test(w)).length;
  add({
    id: 'words', category: 'content', weight: 3, title: words < 300 ? 'Thin content' : `${fmt(words)} words of content`,
    status: words < 300 ? 'warn' : 'pass', found: `About ${fmt(words)} words of main content (menus and footer excluded).`,
    why: 'Pages with too little content rarely rank or get quoted by AI assistants.',
    fix: words < 300 ? 'Expand with useful details: services, benefits, process, pricing guidance and FAQs.' : 'No action needed.',
  });

  const schemaTypes = new Set<string>();
  let bizNode = false;
  $('script[type="application/ld+json"]').each((_, e) => {
    try {
      const walk = (n: any) => {
        if (!n || typeof n !== 'object') return;
        if (Array.isArray(n)) return n.forEach(walk);
        if (n['@type']) ([] as string[]).concat(n['@type']).forEach((t) => schemaTypes.add(String(t)));
        if (n['@type'] && (n.address || n.telephone || n.logo || n.sameAs)) bizNode = true;
        if (n['@graph']) walk(n['@graph']);
      };
      walk(JSON.parse($(e).contents().text()));
    } catch { /* invalid json-ld */ }
  });
  const types = [...schemaTypes];
  add({
    id: 'schema', category: 'content', weight: 3, title: types.length ? 'Structured data found' : 'No structured data (schema)',
    status: types.length ? 'pass' : 'warn', found: types.length ? `Schema types: ${types.slice(0, 8).join(', ')}.` : 'No JSON-LD structured data on the page.',
    why: 'Schema helps Google show rich results and helps AI assistants understand and cite your business.',
    fix: types.length ? 'No action needed.' : 'Add Organization (or LocalBusiness), Service and FAQPage schema.',
  });

  const hasBizSchema = bizNode || types.some((t) => /Organization|LocalBusiness|Corporation|Store|Restaurant|Dentist|Physician|Attorney|Hotel|Plumber|Electrician|Contractor|Agency|Clinic|School|Service$/i.test(t));
  add({
    id: 'entity', category: 'content', weight: 2, title: hasBizSchema ? 'Business identity is marked up' : 'Business identity is not marked up',
    status: hasBizSchema ? 'pass' : 'warn', found: hasBizSchema ? `Business schema found (${types.slice(0, 3).join(', ')}).` : 'No Organization or LocalBusiness schema found.',
    why: 'AI search tools rely on clear business details (name, address, phone, services) to recommend you.',
    fix: hasBizSchema ? 'No action needed.' : 'Add Organization or LocalBusiness schema with name, logo, address, phone and social profiles.',
  });

  const hasFaq = types.some((t) => /FAQPage/i.test(t)) || /frequently asked|faq/i.test($text('body').text());
  add({
    id: 'faq', category: 'content', weight: 1, title: hasFaq ? 'FAQ content found' : 'No FAQ section',
    status: hasFaq ? 'pass' : 'warn', found: hasFaq ? 'The page includes FAQ content.' : 'No FAQ section or FAQ schema found.',
    why: 'Clear question-and-answer content is easy for Google and AI assistants to quote.', fix: hasFaq ? 'No action needed.' : 'Add 4–6 real customer questions with short, direct answers.',
  });

  const contact = $('a[href^="tel:"]').length > 0 || $('a[href^="mailto:"]').length > 0;
  add({
    id: 'contact', category: 'content', weight: 1, title: contact ? 'Contact details are clickable' : 'No clickable phone or email',
    status: contact ? 'pass' : 'warn', found: contact ? 'Clickable phone (tel:) or email (mailto:) link found.' : 'No tel: or mailto: links on the page.',
    why: 'Easy contact options build trust and turn visitors into enquiries, especially on mobile.', fix: contact ? 'No action needed.' : 'Add a click-to-call phone number and email link.',
  });

  let llms = false;
  try { const r = await safeFetch(`${origin}/llms.txt`, { timeoutMs: 8000, maxBytes: 200_000 }); llms = r.status === 200 && !/<html/i.test(r.body.slice(0, 300)); } catch { /* ignore */ }
  add({
    id: 'llms', category: 'content', weight: 1, title: llms ? 'llms.txt found' : 'No llms.txt file', status: 'info',
    found: llms ? `${origin}/llms.txt exists.` : 'No /llms.txt file.', why: 'An emerging, optional file that summarises your site for AI tools. Not a ranking factor today.',
    fix: llms ? 'No action needed.' : 'Optional: add an llms.txt summarising your key pages.',
  });

  const tracking = /googletagmanager\.com|gtag\(|google-analytics\.com|GTM-[A-Z0-9]{4,}/.test(html);
  add({
    id: 'analytics', category: 'content', weight: 1, title: tracking ? 'Google Analytics or Tag Manager found' : 'No Google Analytics tag seen in the page code',
    status: tracking ? 'pass' : 'info',
    found: tracking ? 'A Google Analytics / Tag Manager tag is in the page code.' : 'We could not see Google Analytics or Tag Manager in the HTML (it may still be loaded another way).',
    why: 'Without analytics you cannot measure which pages and campaigns bring enquiries.', fix: tracking ? 'No action needed.' : 'Install Google Analytics 4, ideally through Google Tag Manager.',
  });

  // ---------- 5. Speed & mobile ----------
  const viewport = $('meta[name="viewport"]').attr('content') || '';
  add({
    id: 'viewport', category: 'performance', weight: 4, title: viewport.includes('width=device-width') ? 'Mobile viewport is set' : 'Mobile viewport is missing',
    status: viewport.includes('width=device-width') ? 'pass' : 'fail', found: viewport ? `viewport: "${viewport}"` : 'No viewport meta tag.',
    why: 'Without it, the site looks tiny and zoomed-out on phones, where most visitors come from.', fix: viewport ? 'No action needed.' : 'Add <meta name="viewport" content="width=device-width, initial-scale=1">.',
  });

  add({
    id: 'response', category: 'performance', weight: 2,
    title: page.ms < 800 ? 'Fast server response' : page.ms < 1800 ? 'Server response could be faster' : 'Slow server response',
    status: page.ms < 800 ? 'pass' : page.ms < 1800 ? 'warn' : 'fail', found: `The HTML took ${sec(page.ms)} to download from our test server.`,
    why: 'A slow server delays everything else on the page.', fix: page.ms < 800 ? 'No action needed.' : 'Use caching, a CDN and better hosting.',
  });

  const kb = Math.round(page.bytes / 1024);
  if (kb > 300) add({
    id: 'html-size', category: 'performance', weight: 1, title: 'Large HTML page', status: 'warn', found: `The HTML alone is ${fmt(kb)} KB.`,
    why: 'Very large HTML slows down the first view, especially on mobile data.', fix: 'Remove inline bloat (large inline scripts/styles, hidden content).',
  });

  const psi = await psiPromise;
  const mobile = psi[0].status === 'fulfilled' ? psi[0].value : null;
  const desktop = psi[1].status === 'fulfilled' ? psi[1].value : null;
  const psiRaw = psi[0].status === 'rejected' ? String((psi[0] as PromiseRejectedResult).reason?.message || psi[0].reason) : undefined;
  if (psiRaw !== undefined) console.error('[pagespeed]', psiRaw);
  const psiError = psiRaw === undefined ? undefined : /fetch failed|abort|ECONN|ENOTFOUND/i.test(psiRaw) ? 'Google PageSpeed Insights did not respond in time' : /quota/i.test(psiRaw) ? 'daily PageSpeed quota reached; add a PAGESPEED_API_KEY' : psiRaw.slice(0, 160);
  if (mobile && mobile.performance !== null) {
    const p = mobile.performance;
    add({
      id: 'psi-mobile', category: 'performance', weight: 4, title: `Mobile PageSpeed score: ${p}/100`, status: p >= 90 ? 'pass' : p >= 50 ? 'warn' : 'fail',
      found: `Google PageSpeed Insights mobile performance score is ${p}.${mobile.opportunities.length ? ' Biggest savings: ' + mobile.opportunities.slice(0, 2).map((o) => `${o.title} (${sec(o.savingsMs)})`).join('; ') + '.' : ''}`,
      why: 'Slow mobile pages lose visitors before they see your offer, and speed is part of Google’s page experience signals.',
      fix: p >= 90 ? 'No action needed.' : 'Start with the biggest savings listed: usually images, unused JavaScript and render-blocking files.',
    });
    if (mobile.lcpMs !== null) add({
      id: 'lcp', category: 'performance', weight: 3, title: `Largest Contentful Paint: ${sec(mobile.lcpMs)} (mobile)`,
      status: mobile.lcpMs <= 2500 ? 'pass' : mobile.lcpMs <= 4000 ? 'warn' : 'fail',
      found: `Main content becomes visible after ${sec(mobile.lcpMs)} in Google's mobile test${mobile.fieldLcpMs ? `; real Chrome users see ${sec(mobile.fieldLcpMs)}` : ''}. Google's target is 2.5 s.`,
      why: 'This is how long visitors wait to see your main content. It is a Core Web Vital.', fix: mobile.lcpMs <= 2500 ? 'No action needed.' : 'Compress and resize the hero image, preload it, and reduce render-blocking CSS/JS.',
    });
    if (mobile.cls !== null) add({
      id: 'cls', category: 'performance', weight: 2, title: `Layout shift (CLS): ${mobile.cls.toFixed(2)}`,
      status: mobile.cls <= 0.1 ? 'pass' : mobile.cls <= 0.25 ? 'warn' : 'fail', found: `Cumulative Layout Shift is ${mobile.cls.toFixed(2)} (target 0.1 or less).`,
      why: 'Content that jumps around while loading causes mis-clicks and frustration.', fix: mobile.cls <= 0.1 ? 'No action needed.' : 'Set width and height on images, ads and embeds.',
    });
    if (mobile.tbtMs !== null) add({
      id: 'tbt', category: 'performance', weight: 2, title: `Total Blocking Time: ${fmt(Math.round(mobile.tbtMs))} ms`,
      status: mobile.tbtMs <= 200 ? 'pass' : mobile.tbtMs <= 600 ? 'warn' : 'fail', found: `The page is unresponsive for ${fmt(Math.round(mobile.tbtMs))} ms while loading (target 200 ms).`,
      why: 'Heavy JavaScript makes buttons and menus slow to react.', fix: mobile.tbtMs <= 200 ? 'No action needed.' : 'Remove unused scripts and delay non-essential third-party code.',
    });
  }

  // ---------- 6. Score ----------
  const value: Record<Status, number | null> = { pass: 1, warn: 0.5, fail: 0, info: null };
  const cats: Category[] = ['technical', 'onpage', 'performance', 'content'];
  let wSum = 0, sSum = 0;
  const categoryScores = cats.map((c) => {
    // Without Google PageSpeed data we do not score speed at all (a viewport tag alone says nothing about speed)
    if (c === 'performance' && !mobile) {
      const cs0 = checks.filter((x) => x.category === c);
      return { category: c, label: CATEGORY_LABELS[c], score: null, errors: cs0.filter((x) => x.status === 'fail').length, warnings: cs0.filter((x) => x.status === 'warn').length };
    }
    const cs = checks.filter((x) => x.category === c && value[x.status] !== null);
    const w = cs.reduce((a, x) => a + x.weight, 0);
    const s = cs.reduce((a, x) => a + x.weight * (value[x.status] as number), 0);
    wSum += w; sSum += s;
    return {
      category: c, label: CATEGORY_LABELS[c], score: w ? Math.round((s / w) * 100) : null,
      errors: cs.filter((x) => x.status === 'fail').length, warnings: cs.filter((x) => x.status === 'warn').length,
    };
  });
  const score = wSum ? Math.round((sSum / wSum) * 100) : 0;
  const counts = {
    pass: checks.filter((c) => c.status === 'pass').length,
    warn: checks.filter((c) => c.status === 'warn').length,
    fail: checks.filter((c) => c.status === 'fail').length,
  };

  const order: Record<Status, number> = { fail: 0, warn: 1, info: 2, pass: 3 };
  checks.sort((a, b) => order[a.status] - order[b.status] || b.weight - a.weight);

  const quickWins = checks.filter((c) => c.status === 'fail' || c.status === 'warn').slice(0, 3).map((c) => ({ title: c.title, detail: `${c.found} ${c.fix}` }));

  const backlinks = await blPromise;

  // ---------- 7. Metrics with sources ----------
  const metrics: Metric[] = [];
  if (mobile?.performance != null) metrics.push({ label: 'Mobile PageSpeed', value: `${mobile.performance} / 100`, source: 'Google PageSpeed Insights' });
  if (desktop?.performance != null) metrics.push({ label: 'Desktop PageSpeed', value: `${desktop.performance} / 100`, source: 'Google PageSpeed Insights' });
  if (mobile?.lcpMs != null) metrics.push({ label: 'Largest Contentful Paint', value: sec(mobile.lcpMs), source: 'Google PageSpeed (mobile lab)' });
  if (sitemapFound) metrics.push({ label: sitemapIsIndex ? 'Sub-sitemaps' : 'Pages in sitemap', value: fmt(sitemapCount), source: 'Your XML sitemap' });
  metrics.push({ label: 'Words on page', value: fmt(words), source: 'Measured on your page' });
  metrics.push({ label: 'Internal links', value: fmt(internal.size), source: 'Measured on your page' });
  if (backlinks.connected && !backlinks.error) {
    if (backlinks.rank != null) metrics.push({ label: 'Domain Rank', value: fmt(backlinks.rank), source: 'DataForSEO (0–1000 scale)' });
    if (backlinks.backlinks != null) metrics.push({ label: 'Backlinks', value: fmt(backlinks.backlinks), source: 'DataForSEO' });
    if (backlinks.referringDomains != null) metrics.push({ label: 'Referring domains', value: fmt(backlinks.referringDomains), source: 'DataForSEO' });
    if (backlinks.totalKeywords != null) metrics.push({ label: 'Ranking keywords', value: fmt(backlinks.totalKeywords), source: `DataForSEO, Google ${backlinks.locationName}` });
  }

  // ---------- 8. Plain-English summary (facts only) ----------
  // Name the strongest and weakest of the same six areas the report and PDF show
  const scored = areaResults({ checks, pagespeed: { mobile, desktop } } as unknown as AnalysisResult).filter((a) => a.score !== null).map((a) => ({ label: a.name, score: a.score as number }));
  const best = [...scored].sort((a, b) => b.score - a.score)[0];
  const worst = [...scored].sort((a, b) => a.score - b.score)[0];
  const strengths = checks.filter((c) => c.status === 'pass' && c.weight >= 3).slice(0, 2).map((c) => c.title.charAt(0).toLowerCase() + c.title.slice(1));
  const summary =
    `We ran ${counts.pass + counts.warn + counts.fail} checks on ${host}: ${counts.pass} passed, ${counts.warn} need attention and ${counts.fail} are errors. ` +
    (strengths.length ? `Good news: ${strengths.join(' and ')}. ` : '') +
    (best && worst && best.label !== worst.label ? `Your strongest area is ${best.label} (${best.score}); the biggest opportunity is ${worst.label} (${worst.score}). ` : '') +
    (!mobile ? 'Speed was not scored because Google PageSpeed data was unavailable for this check. ' : '') +
    (counts.fail ? `Fixing the ${plural(counts.fail, 'error')} first is the fastest way to make your site easier for Google to crawl, understand and show.` : 'There are no critical errors; the warnings below are the next improvements.');

  const details = collectDetails({
    $, mainText: $text('body').text().replace(/\s+/g, ' ').trim(), html, pageUrl: page.url, host, status: page.status, redirects: page.redirects, ms: page.ms, bytes: page.bytes,
    headers: page.headers, internal: internalList, external: externalList, broken, checkedLinks: sample.length, schemaTypes: types,
    robotsFound: robotsOk, sitemapsListed: [...robotsTxt.matchAll(/^\s*sitemap:\s*(\S+)/gim)].length,
    sitemap: sitemapFound ? { url: sitemapFound, count: sitemapCount, isIndex: sitemapIsIndex } : null,
  });

  const [estimates, tranco] = await trafficPromise;
  const traffic = { estimates, tranco, crux: mobile ? mobile.fieldCategory != null : null, markets: marketSignals($, html, host) };

  return {
    details, traffic,
    version: 1, url: start.toString(), finalUrl: page.url, host, checkedAt: new Date().toISOString(),
    location: locationName(loc), keyword, score, categoryScores, counts, checks, metrics,
    pagespeed: { mobile, desktop, error: mobile ? undefined : psiError }, backlinks, quickWins, summary,
  };
}

/** True only when the group that applies to all crawlers (User-agent: *) disallows the whole site and allows nothing back. */
function robotsBlocksAll(txt: string) {
  const groups: { agents: string[]; rules: { type: string; path: string }[] }[] = [];
  let cur: (typeof groups)[number] | null = null;
  let lastWasAgent = false;
  for (const raw of txt.split(/\r?\n/)) {
    const line = raw.replace(/#.*/, '').trim();
    const m = line.match(/^([a-z-]+)\s*:\s*(.*)$/i);
    if (!m) continue;
    const key = m[1].toLowerCase(), val = m[2].trim();
    if (key === 'user-agent') {
      if (!cur || !lastWasAgent) { cur = { agents: [], rules: [] }; groups.push(cur); }
      cur.agents.push(val.toLowerCase());
      lastWasAgent = true;
    } else {
      lastWasAgent = false;
      if (cur && (key === 'disallow' || key === 'allow')) cur.rules.push({ type: key, path: val });
    }
  }
  const star = groups.filter((g) => g.agents.includes('*'));
  if (!star.length) return false;
  const rules = star.flatMap((g) => g.rules);
  return rules.some((r) => r.type === 'disallow' && r.path === '/') && !rules.some((r) => r.type === 'allow' && r.path && r.path !== '');
}
