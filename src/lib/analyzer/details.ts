import type { CheerioAPI } from 'cheerio';
import type { PageDetails } from './types';

const STOP = new Set(('a about above after again against all am an and any are as at be because been before being below between both but by can could did do does doing down during each few for from further had has have having he her here hers herself him himself his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours ourselves out over own same she should so some such than that the their theirs them themselves then there these they this those through to too under until up very was we were what when where which while who whom why will with you your yours yourself yourselves also get got us may one two new use using used like make made many much way well every within without across per via etc cant dont wont its were youre').split(/\s+/));

/** Technologies we can recognise reliably from the page code. Only shown when a clear fingerprint is present. */
const TECH: [string, RegExp][] = [
  ['WordPress', /wp-content\/|wp-includes\//i],
  ['WooCommerce', /woocommerce/i],
  ['Shopify', /cdn\.shopify\.com|Shopify\.theme/i],
  ['Wix', /static\.wixstatic\.com|wix-code/i],
  ['Squarespace', /static1\.squarespace\.com/i],
  ['Webflow', /webflow\.(js|com)|data-wf-page/i],
  ['Next.js', /\/_next\/static\//i],
  ['Elementor', /elementor/i],
  ['Yoast SEO', /yoast/i],
  ['Rank Math', /rank-math|rankmath/i],
  ['Google Tag Manager', /googletagmanager\.com\/gtm\.js|GTM-[A-Z0-9]{4,}/],
  ['Google Analytics 4', /gtag\/js\?id=G-|['"]G-[A-Z0-9]{6,}['"]/],
  ['Google Ads tag', /AW-\d{6,}/],
  ['Meta Pixel', /connect\.facebook\.net\/[^"']*fbevents\.js|fbq\(/],
  ['Microsoft Clarity', /clarity\.ms/i],
  ['Hotjar', /static\.hotjar\.com|hotjar/i],
  ['HubSpot', /js\.hs-scripts\.com|hs-analytics/i],
  ['Cloudflare', /cdn-cgi\//i],
  ['jQuery', /jquery(\.min)?\.js/i],
  ['Bootstrap', /bootstrap(\.min)?\.(css|js)/i],
  ['Tawk.to chat', /embed\.tawk\.to/i],
  ['WhatsApp chat link', /wa\.me\/|api\.whatsapp\.com/i],
];

function syllables(word: string) {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const m = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '').match(/[aeiouy]{1,2}/g);
  return Math.max(1, m ? m.length : 1);
}

export function collectDetails(opts: {
  $: CheerioAPI; mainText: string; html: string; pageUrl: string; host: string; status: number; redirects: string[]; ms: number; bytes: number;
  headers: Headers; internal: { url: string; text: string }[]; external: { url: string; text: string; nofollow: boolean }[];
  broken: string[]; checkedLinks: number; schemaTypes: string[]; robotsFound: boolean; sitemapsListed: number;
  sitemap: { url: string; count: number; isIndex: boolean } | null;
}): PageDetails {
  const { $, mainText, html } = opts;
  const clean = (s: string) => s.replace(/\s+/g, ' ').trim();

  const headings: PageDetails['headings'] = [];
  const headingCounts = { h1: 0, h2: 0, h3: 0, h4: 0, h5: 0, h6: 0 };
  $('h1, h2, h3, h4, h5, h6').each((_, e) => {
    const level = Number((e as any).tagName?.slice(1) || (e as any).name?.slice(1));
    if (!level) return;
    headingCounts[`h${level}` as keyof typeof headingCounts]++;
    const text = clean($(e).text());
    if (text && headings.length < 80) headings.push({ level, text: text.slice(0, 140) });
  });

  // Keywords and phrases from the main content
  const tokens = mainText.toLowerCase().replace(/[’']/g, "'").match(/[a-z][a-z0-9'-]{1,}/g) || [];
  const words = tokens.filter((t) => t.length > 2 && !STOP.has(t) && !/^\d/.test(t));
  const total = tokens.length || 1;
  const wc = new Map<string, number>();
  for (const w of words) wc.set(w, (wc.get(w) || 0) + 1);
  const keywords = [...wc.entries()].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, 15)
    .map(([word, count]) => ({ word, count, density: Math.round((count / total) * 1000) / 10 }));
  const pc = new Map<string, number>();
  for (let i = 0; i < tokens.length - 1; i++) {
    const a = tokens[i], b = tokens[i + 1];
    if (STOP.has(a) || STOP.has(b) || a.length < 3 || b.length < 3) continue;
    const k = `${a} ${b}`;
    pc.set(k, (pc.get(k) || 0) + 1);
  }
  const phrases = [...pc.entries()].filter(([, c]) => c >= 2).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([phrase, count]) => ({ phrase, count }));

  // Readability (Flesch reading ease; meaningful for English text with enough words)
  const sentences = mainText.split(/[.!?]+(\s|$)/).map((s) => s.trim()).filter((s) => s.split(/\s+/).length >= 3);
  const wordList = mainText.split(/\s+/).filter((w) => /[a-z]/i.test(w));
  let flesch: number | null = null;
  if (wordList.length >= 100 && sentences.length >= 5) {
    const syl = wordList.reduce((s, w) => s + syllables(w), 0);
    flesch = Math.round(Math.max(0, Math.min(100, 206.835 - 1.015 * (wordList.length / sentences.length) - 84.6 * (syl / wordList.length))));
  }
  const readLabel = flesch === null ? 'Not enough text to measure' : flesch >= 70 ? 'Easy to read' : flesch >= 50 ? 'Fairly easy' : flesch >= 30 ? 'Difficult' : 'Very difficult';

  const textBytes = Buffer.byteLength(mainText, 'utf8');
  const textHtmlRatio = opts.bytes ? Math.round((textBytes / opts.bytes) * 1000) / 10 : 0;

  // Images
  const imgs = $('img');
  const missingAlt: string[] = [];
  let missingSize = 0, lazy = 0;
  imgs.each((_, e) => {
    const $e = $(e);
    const src = $e.attr('src') || $e.attr('data-src') || '';
    if (!($e.attr('alt') || '').trim() && missingAlt.length < 25 && src) { try { missingAlt.push(new URL(src, opts.pageUrl).toString()); } catch { /* skip */ } }
    if (!$e.attr('width') || !$e.attr('height')) missingSize++;
    if (($e.attr('loading') || '').toLowerCase() === 'lazy') lazy++;
  });

  // Resources
  const thirdParty = new Set<string>();
  let externalScripts = 0;
  const bare = opts.host.replace(/^www\./, '');
  $('script[src], link[rel="stylesheet"][href], iframe[src]').each((_, e) => {
    const src = $(e).attr('src') || $(e).attr('href') || '';
    try {
      const u = new URL(src, opts.pageUrl);
      if (!u.hostname.endsWith(bare)) { thirdParty.add(u.hostname); if ((e as any).name === 'script' || (e as any).tagName === 'script') externalScripts++; }
    } catch { /* skip */ }
  });

  const h = (k: string) => opts.headers.get(k);
  const tech = TECH.filter(([, re]) => re.test(html)).map(([n]) => n);
  const server = h('server');
  if (server && /cloudflare/i.test(server) && !tech.includes('Cloudflare')) tech.push('Cloudflare');
  if (h('x-powered-by')) tech.push(`Powered by ${h('x-powered-by')!.slice(0, 30)}`);

  return {
    serp: {
      title: clean($('title').first().text()),
      description: clean($('meta[name="description"]').attr('content') || ''),
      displayUrl: opts.pageUrl.replace(/^https?:\/\//, '').replace(/\/$/, ''),
    },
    headings, headingCounts, keywords, phrases,
    readability: { sentences: sentences.length, avgSentenceWords: sentences.length ? Math.round(wordList.length / sentences.length) : 0, flesch, label: readLabel },
    textHtmlRatio,
    links: {
      internal: opts.internal.slice(0, 100), external: opts.external.slice(0, 60),
      internalCount: opts.internal.length, externalCount: opts.external.length,
      nofollowCount: opts.external.filter((l) => l.nofollow).length, broken: opts.broken, checked: opts.checkedLinks,
    },
    images: { total: imgs.length, missingAlt, missingAltCount: imgs.filter((_, e) => !($(e).attr('alt') || '').trim()).length, missingSize, lazy },
    social: {
      ogTitle: $('meta[property="og:title"]').attr('content') || null,
      ogDescription: $('meta[property="og:description"]').attr('content') || null,
      ogImage: (() => { const v = $('meta[property="og:image"]').attr('content'); try { return v ? new URL(v, opts.pageUrl).toString() : null; } catch { return null; } })(),
      twitterCard: $('meta[name="twitter:card"]').attr('content') || null,
    },
    schemaTypes: opts.schemaTypes,
    technical: {
      status: opts.status, finalUrl: opts.pageUrl, redirects: opts.redirects, responseMs: opts.ms, htmlKb: Math.round(opts.bytes / 1024),
      https: opts.pageUrl.startsWith('https://'), canonical: $('link[rel="canonical"]').attr('href') || null,
      metaRobots: $('meta[name="robots"]').attr('content') || null, lang: $('html').attr('lang') || null,
      charset: $('meta[charset]').attr('charset') || (/charset=([\w-]+)/i.exec($('meta[http-equiv="Content-Type" i]').attr('content') || '')?.[1] ?? null) || (/charset=([\w-]+)/i.exec(h('content-type') || '')?.[1] ?? null),
      viewport: $('meta[name="viewport"]').attr('content') || null,
      favicon: $('link[rel~="icon"], link[rel="shortcut icon"], link[rel="apple-touch-icon"]').length > 0,
      hreflang: $('link[rel="alternate"][hreflang]').length,
      compression: h('content-encoding'), server: server ? server.slice(0, 40) : null,
      robotsTxt: opts.robotsFound, sitemapsListed: opts.sitemapsListed, sitemap: opts.sitemap,
    },
    security: {
      hsts: !!h('strict-transport-security'), csp: !!h('content-security-policy'), xFrameOptions: !!h('x-frame-options') || /frame-ancestors/i.test(h('content-security-policy') || ''),
      xContentType: (h('x-content-type-options') || '').toLowerCase() === 'nosniff', referrerPolicy: !!h('referrer-policy'),
    },
    resources: {
      scripts: $('script').length, externalScripts, stylesheets: $('link[rel="stylesheet"]').length, iframes: $('iframe').length,
      thirdPartyDomains: [...thirdParty].slice(0, 20),
    },
    tech,
  };
}
