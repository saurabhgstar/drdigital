/**
 * Builds every page of the Dr. Digital Ads site plan (Excel: "Dr. Digital Ads Menu") as CMS pages,
 * plus the header mega menu and footer. Pages the plan says need verified details are created as drafts.
 */
import { SERVICES, SERVICE_GROUPS, type SvcRow } from './services';
import { PILLAR_CHILDREN, VIDEO_SLUGS, VIDEO_STEPS } from './creative-pr';
import { buildFinalPages, FINAL_PUBLISH } from './finish';
import { MARKETPLACE, MARKETPLACE_STEPS, INDUSTRIES, ACADEMY } from './verticals';

type Sec = { id: string; type: string; data: any };
export type NewPage = { slug: string; kind: 'page' | 'service'; title: string; sort: number; published: boolean; card: any; seo: any; sections: Sec[] };

let n = 0;
export type { Sec };
export const S = (type: string, data: any): Sec => ({ id: `x${(++n).toString(36)}${Math.random().toString(36).slice(2, 6)}`, type, data });
const split = (s: string) => { const [title, text] = s.split('|'); return { title, text }; };
export const cta = (heading: string, text: string, buttonText = 'Get a Free Proposal →', buttonLink = '/contact', style = 'dark') => S('cta', { heading, text, buttonText, buttonLink, style });
export const hero = (eyebrow: string, heading: string, text: string, opts: any = {}) => S('hero', { bg: 'light', breadcrumb: true, eyebrow, heading, text, primaryText: 'Get a Free Proposal →', primaryLink: '/contact', secondaryText: 'Free website analysis', secondaryLink: '/seo-analyzer', badges: [], cardStats: [], bullets: [], ...opts });
export const link = (title: string, url: string, text = '', icon = '') => ({ title, url, text, icon });
/** First sentence of a text, ending with exactly one full stop. */
export const first = (t: string) => t.split(/(?<=[.!?])\s/)[0].replace(/[.!?]?$/, '.').replace(/\.\.$/, '.');

const svcUrl = (s: SvcRow) => `/services/${s.slug}`;
const mktUrl = (s: SvcRow) => (s.slug === 'marketplace' ? '/marketplace' : `/marketplace/${s.slug}`);

/* ---------------- Service & marketplace pages ---------------- */
export function servicePage(s: SvcRow, opts: { base: 'services' | 'marketplace'; steps: [string, string][]; related: SvcRow[]; contact: string; sort: number; published: boolean; eyebrow: string }): NewPage {
  const url = opts.base === 'services' ? svcUrl : mktUrl;
  const inc = s.inc.map(split);
  return {
    slug: `${opts.base}/${s.slug}`, kind: 'service', title: s.name, sort: opts.sort, published: opts.published,
    card: { title: s.name, text: first(s.sub), tags: inc.slice(0, 3).map((i) => i.title.split(' ')[0] === 'Google' ? i.title : i.title.split(/[&,]/)[0].trim()).slice(0, 3), icon: s.icon },
    seo: { title: s.name, description: s.desc },
    sections: [
      hero(opts.eyebrow, s.h1, s.sub, { bullets: inc.slice(0, 4).map((i) => ({ text: i.title })), primaryLink: opts.contact }),
      S('cards', { bg: 'white', eyebrow: "What's included", heading: `What our ${s.name.replace(/ Services$/, '')} service includes`, columns: inc.length > 4 ? '3' : '2', numbered: false, items: inc.map((i) => ({ icon: 'check', ...i })) }),
      ...(opts.base === 'services' && PILLAR_CHILDREN[s.slug] ? [S('links', { bg: 'light', eyebrow: 'Explore', heading: `All ${s.name.replace(/ Services$/, '').replace(/^Creative Design$/, 'creative design').replace(/^PR & Media Marketing$/, 'PR & media')} services`, columns: '3',
        items: PILLAR_CHILDREN[s.slug].map((c) => SERVICES.find((x) => x.slug === c)).filter(Boolean).map((x) => link(x!.name, svcUrl(x!), first(x!.sub), x!.icon)) })] : []),
      S('steps', { bg: opts.base === 'services' && PILLAR_CHILDREN[s.slug] ? 'white' : 'light', eyebrow: 'How we work', heading: 'A clear, transparent process', items: opts.steps.map(([title, text]) => ({ title, text })) }),
      S('faq', { bg: 'white', heading: `${s.name.replace(/ Services$/, '')} FAQs`, items: [...s.faqs, ['When will I get my analysis report?', 'You get a free analysis report within 24 hours of your enquiry, followed by a tailored proposal.']].map(([q, a]) => ({ q, a })) }),
      S('links', { bg: 'light', heading: 'Related services', columns: '3', items: opts.related.filter((r) => r.slug !== s.slug).slice(0, 6).map((r) => link(r.name, url(r), first(r.sub), r.icon)) }),
      cta(`Ready to get started with ${s.name.replace(/ Services$/, '')}?`, 'Tell us about your goals and get a free, no-obligation proposal. No hidden costs, ever.', 'Get a Free Proposal →', opts.contact),
    ],
  };
}

/* ---------------- Locations ---------------- */
export const COUNTRIES: { slug: string; name: string; adj: string; currency: string; time: string; context: string; markets: string; office?: string }[] = [
  { slug: 'india', name: 'India', adj: 'Indian', currency: 'INR', time: 'Our delivery team works from Noida, so we share your working hours.', office: 'Our team is based at our office in Noida, Uttar Pradesh.',
    context: 'Indian buyers research heavily on mobile, compare on marketplaces such as Amazon and Flipkart, and increasingly expect WhatsApp as a way to talk to businesses. Competition for local and national search is intense in most categories, so clear positioning, fast mobile pages and well-structured campaigns matter.',
    markets: 'We work with Indian businesses on SEO, Google and Meta Ads, Amazon and Flipkart, websites and WhatsApp-based lead follow-up.' },
  { slug: 'usa', name: 'United States', adj: 'US', currency: 'USD', time: 'We have a presence in Wilmington, Delaware, and our India-based team provides extended coverage across US time zones.', office: 'Our US office is in Wilmington, Delaware.',
    context: 'The US is one of the most competitive digital advertising markets, with high cost per click in many industries. Local SEO, strong reviews and careful conversion tracking are essential for service businesses, while eCommerce brands depend on Google Shopping, Meta and Amazon.',
    markets: 'We support US businesses with local and national SEO, Google Ads, Meta Ads, Shopify and WordPress websites, and Amazon marketing.' },
  { slug: 'uk', name: 'United Kingdom', adj: 'UK', currency: 'GBP', time: 'Our team works remotely with UK clients; UK mornings overlap with Indian afternoons, which makes same-day communication easy.',
    context: 'UK buyers value trust signals, clear pricing and strong reviews. Privacy and consent requirements are strict, so analytics and remarketing need a consent-aware set-up. Search, Shopping and paid social are well established across most sectors.',
    markets: 'We work with UK businesses on SEO, Google Ads, social media and eCommerce marketing, delivered remotely.' },
  { slug: 'uae', name: 'United Arab Emirates', adj: 'UAE', currency: 'AED', time: 'The UAE is only 1.5 hours behind India, so our working days almost fully overlap.',
    context: 'The UAE market is mobile-first and highly competitive, with strong demand in real estate, hospitality, retail and professional services. Campaigns often need to reach both English and Arabic-speaking audiences, and WhatsApp is a common way to enquire.',
    markets: 'We support UAE businesses with SEO, Google and Meta Ads, websites and lead generation, delivered remotely.' },
  { slug: 'canada', name: 'Canada', adj: 'Canadian', currency: 'CAD', time: 'We work remotely with Canadian clients, with scheduled calls arranged around your time zone.',
    context: 'Canadian businesses often target both national and local audiences, and some need English and French content. Local SEO, Google Ads and well-tracked lead generation are common priorities for service businesses.',
    markets: 'We work with Canadian businesses on SEO, PPC management, social media and websites, delivered remotely.' },
  { slug: 'australia', name: 'Australia', adj: 'Australian', currency: 'AUD', time: 'Indian mornings overlap with Australian afternoons, which gives us a useful daily window for calls and updates.',
    context: 'Australian buyers rely heavily on Google search and reviews, and eCommerce competition is strong. Local SEO and Google Ads are key for service businesses, while online stores invest in Shopping, Meta and conversion optimisation.',
    markets: 'We support Australian businesses with SEO, eCommerce SEO, Google Ads and social media, delivered remotely.' },
];
export const CITIES: [string, string][] = [
  ['india', 'Delhi'], ['india', 'Noida'], ['india', 'Gurugram'], ['india', 'Mumbai'], ['india', 'Bengaluru'], ['india', 'Hyderabad'], ['india', 'Pune'],
  ['usa', 'New York'], ['usa', 'Los Angeles'], ['usa', 'Chicago'], ['usa', 'Houston'], ['usa', 'Dallas'],
  ['uk', 'London'], ['uk', 'Manchester'], ['uk', 'Birmingham'],
  ['uae', 'Dubai'], ['uae', 'Abu Dhabi'], ['uae', 'Sharjah'],
  ['canada', 'Toronto'], ['canada', 'Vancouver'], ['canada', 'Calgary'],
  ['australia', 'Sydney'], ['australia', 'Melbourne'], ['australia', 'Brisbane'],
];
export const SVC_LOC: [string, string, string, string][] = [
  ['uae/dubai/seo-agency', 'SEO Agency in Dubai', 'seo', 'uae'],
  ['uae/dubai/google-ads-agency', 'Google Ads Agency in Dubai', 'google-ads', 'uae'],
  ['uk/london/social-media-marketing', 'Social Media Marketing Agency in London', 'social-media-marketing', 'uk'],
  ['canada/toronto/ppc-management', 'PPC Management Agency in Toronto', 'google-ads', 'canada'],
  ['india/delhi/web-development', 'Web Development Company in Delhi', 'website-development', 'india'],
  ['australia/ecommerce-seo', 'eCommerce SEO Agency in Australia', 'ecommerce-seo', 'australia'],
  ['usa/amazon-marketing', 'Amazon Marketing Agency in USA', 'marketplace:amazon', 'usa'],
  ['uk/marketplace-management', 'Marketplace Management in UK', 'marketplace:account-management', 'uk'],
];
export const kebab = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
export const PILLAR_LINKS = () => SERVICES.filter((s) => s.pillar).map((s) => link(s.name, svcUrl(s), first(s.sub), s.icon));

function countryPage(c: typeof COUNTRIES[number], i: number): NewPage {
  return {
    slug: `locations/${c.slug}`, kind: 'page', title: `Digital Marketing Agency for ${c.name}`, sort: 300 + i, published: true, card: {},
    seo: { title: `Digital Marketing Agency for ${c.name} Businesses`, description: `SEO, Google Ads, social media, websites and marketplace growth for businesses in ${c.name}. ${c.office ? c.office + ' ' : 'Delivered remotely by our team. '}Free analysis within 24 hours.` },
    sections: [
      hero(`Locations · ${c.name}`, `Digital marketing for businesses in ${c.name}`, `${c.markets} ${c.office || 'We work with you remotely, with clear communication and regular reporting.'}`),
      S('richText', { bg: 'white', width: 'wide', heading: `Marketing in ${c.name}: what matters`, body: `${c.context}\n\nEvery plan we build starts with your market, competitors and customers in ${c.name}, not a generic template.` }),
      S('links', { bg: 'light', eyebrow: 'Services', heading: `Services for ${c.adj} businesses`, columns: '4', items: PILLAR_LINKS() }),
      S('links', { bg: 'white', heading: 'Industries we help', columns: '4', items: INDUSTRIES.map((x) => link(x.name, `/industries/${x.slug}`, '', x.icon)) }),
      S('cards', { bg: 'light', heading: 'How we work with you', columns: '2', numbered: false, items: [
        { icon: 'clock', title: 'Time zones & communication', text: c.time },
        { icon: 'chart', title: 'Transparent reporting', text: 'Monthly reports and a client dashboard with the numbers that matter: rankings, leads, cost per lead and sales.' },
        { icon: 'users', title: 'One account manager', text: 'A single point of contact who knows your business and coordinates every specialist.' },
        { icon: 'dollar', title: 'Clear proposals', text: `Scope and pricing set out in writing before work starts. Ask us about billing in ${c.currency}.` },
      ] }),
      S('faq', { bg: 'white', heading: `FAQs for ${c.adj} businesses`, items: [
        { q: `Do you have an office in ${c.name}?`, a: c.office ? c.office : `No. We work with ${c.adj} clients remotely, by video call, email and WhatsApp, with an agreed reporting schedule.` },
        { q: 'How do we communicate?', a: `${c.time} You get a dedicated account manager and regular reporting.` },
        { q: 'How quickly can we start?', a: 'You get a free analysis report within 24 hours of your enquiry. Most projects start within one to two weeks of approval.' },
      ] }),
      cta(`Grow your business in ${c.name}`, 'Tell us about your goals and get a free, no-obligation proposal.'),
    ],
  };
}

function cityPage(country: typeof COUNTRIES[number], city: string, i: number): NewPage {
  return {
    slug: `locations/${country.slug}/${kebab(city)}`, kind: 'page', title: `Digital Marketing Agency in ${city}`, sort: 400 + i, published: false, card: {},
    seo: { title: `Digital Marketing Agency in ${city}`, description: `SEO, Google Ads, social media and websites for businesses in ${city}, ${country.name}.` },
    sections: [
      hero(`Locations · ${country.name} · ${city}`, `Digital marketing for businesses in ${city}`, `SEO, paid ads, social media and websites for ${city} businesses. [Before publishing: confirm whether we serve ${city} on-site or remotely, and do not imply a local office unless one exists.]`),
      S('richText', { bg: 'white', width: 'wide', heading: `The ${city} market`, body: `[Add genuine local research before publishing: the business environment in ${city}, how local customers search and buy, key competitors and platforms. Avoid generic text that could apply to any city.]` }),
      S('links', { bg: 'light', heading: `Services for ${city} businesses`, columns: '4', items: PILLAR_LINKS() }),
      S('cards', { bg: 'white', heading: `Who we help in ${city}`, columns: '3', numbered: false, items: [{ icon: 'check', title: '[Local industry 1]', text: '[Realistic local example]' }, { icon: 'check', title: '[Local industry 2]', text: '[Realistic local example]' }, { icon: 'check', title: '[Local industry 3]', text: '[Realistic local example]' }] }),
      S('cases', { bg: 'light', heading: 'Relevant results', items: [] }),
      S('faq', { bg: 'white', heading: `FAQs for ${city} businesses`, items: [{ q: `Do you work with businesses in ${city}?`, a: `[Confirm how we serve ${city} clients.]` }, { q: '[Local question about the market or onboarding]', a: '[Accurate answer, unique to this page]' }] }),
      S('links', { bg: 'light', heading: 'More locations', columns: '3', items: [link(country.name, `/locations/${country.slug}`), link('All locations', '/locations')] }),
      cta(`Grow your business in ${city}`, 'Get a free, no-obligation proposal.'),
    ],
  };
}

function serviceLocationPage([path, title, svc, country]: typeof SVC_LOC[number], i: number): NewPage {
  const [kind, slug] = svc.includes(':') ? svc.split(':') : ['services', svc];
  const href = kind === 'marketplace' ? (slug === 'amazon' ? '/marketplace/amazon' : `/marketplace/${slug}`) : `/services/${slug}`;
  const c = COUNTRIES.find((x) => x.slug === country)!;
  return {
    slug: `locations/${path}`, kind: 'page', title, sort: 500 + i, published: false, card: {},
    seo: { title, description: `${title}: strategy, execution and transparent reporting from Dr. Digital Ads.` },
    sections: [
      hero(`Locations · ${c.name}`, title, `[Before publishing: add the distinct local value this page offers, local market context and relevant proof. Only publish where search demand and real delivery capability exist.]`),
      S('richText', { bg: 'white', width: 'wide', heading: 'Why this service matters locally', body: '[Add unique, researched local context for this service and location.]' }),
      S('links', { bg: 'light', heading: 'Learn more', columns: '3', items: [link('Service overview', href), link(c.name, `/locations/${c.slug}`), link('All locations', '/locations')] }),
      S('faq', { bg: 'white', heading: 'FAQs', items: [{ q: '[Local service question]', a: '[Accurate, page-specific answer]' }] }),
      cta(`Talk to us about ${title.toLowerCase()}`, 'Get a free, no-obligation proposal.'),
    ],
  };
}

/* ---------------- Hubs, company and resources ---------------- */
const contactSection = (heading: string, text: string, formType: string, services: string[], formTitle = 'Send your enquiry') =>
  S('contact', { eyebrow: 'Contact us', heading, text, formTitle, buttonText: 'Send enquiry', note: 'We reply within one business day. Your details are never shared.', formType, services: services.map((name) => ({ name })) });

const CASES = [
  { name: 'Farah', tag: 'SEO · Lead generation', s1: '+664%', l1: 'Organic traffic', s2: '+360%', l2: 'Online leads' },
  { name: 'Nationwide Construction', tag: 'PPC · Conversion optimization', s1: '+800%', l1: 'Online leads', s2: '+640%', l2: 'Conversion rate' },
];
const QUOTES = [
  { quote: 'Dr. Digital Ads is a much needed blessing and exceeded our expectations in every way.', name: 'Marci Wiersma', role: 'Broker, About Roatan Real Estate' },
  { quote: 'These guys are incredible.', name: 'Whitney Wells Lewis', role: 'Practice Manager, PARC Urology' },
  { quote: 'Working with the Dr. Digital Ads team has been a most pleasant experience!', name: 'Chad Montgomery', role: 'CEO, Accurate Leak and Line' },
];

const GLOSSARY: [string, string][] = [
  ['A/B testing', 'Comparing two versions of a page, ad or email to see which performs better.'],
  ['ACoS', 'Advertising Cost of Sale: ad spend divided by ad-attributed sales, used on Amazon.'],
  ['AEO', 'Answer Engine Optimization: structuring content so search features and assistants can give it as a direct answer.'],
  ['AI Overviews', 'AI-generated summaries shown at the top of some Google results, with links to sources.'],
  ['Backlink', 'A link from another website to yours. Relevant, trusted backlinks support rankings.'],
  ['Bounce / engagement rate', 'In GA4, engagement rate shows the share of sessions where people actively engaged with your site.'],
  ['Canonical tag', 'A tag that tells search engines which version of a page is the main one.'],
  ['Conversion rate', 'The percentage of visitors who complete a goal, such as an enquiry or purchase.'],
  ['Core Web Vitals', 'Google’s measures of loading (LCP), responsiveness (INP) and visual stability (CLS).'],
  ['CPC', 'Cost per click: what you pay on average each time someone clicks your ad.'],
  ['CPL', 'Cost per lead: total spend divided by the number of leads.'],
  ['CTR', 'Click-through rate: clicks divided by impressions.'],
  ['GEO', 'Generative Engine Optimization: improving how AI assistants understand and mention your business.'],
  ['GA4', 'Google Analytics 4, Google’s current analytics platform based on events.'],
  ['GTM', 'Google Tag Manager, a tool to manage tracking tags without editing website code each time.'],
  ['Hreflang', 'A tag that tells search engines which language or country a page is for.'],
  ['Impression', 'One showing of your ad or search result.'],
  ['Keyword intent', 'What a searcher wants: information, comparison or a purchase.'],
  ['Local pack', 'The map and three business listings shown for local searches on Google.'],
  ['Meta description', 'A short page summary that may appear under your title in search results.'],
  ['Performance Max', 'A Google Ads campaign type that runs across Search, Shopping, YouTube, Display and more from one campaign.'],
  ['Remarketing', 'Showing ads to people who have already visited your website or app.'],
  ['ROAS', 'Return on ad spend: revenue from ads divided by ad cost.'],
  ['Schema markup', 'Structured data added to pages so search engines understand their content.'],
  ['SERP', 'Search engine results page.'],
];

function hubPages(): NewPage[] {
  const groupsOrder = SERVICE_GROUPS.map((g) => g.name);
  const svcHub: NewPage = {
    slug: 'services', kind: 'page', title: 'Services', sort: 1, published: true, card: {},
    seo: { title: 'Digital Marketing Services', description: 'SEO, AI search, Google Ads, social media, web development, eCommerce growth, content, reputation, email automation, analytics and lead generation.' },
    sections: [
      hero('Our services', 'Every channel you need to grow, under one roof', 'SEO, AI search, paid ads, social, websites, eCommerce, content and analytics, planned together by one team with one dedicated account manager.', { breadcrumb: false }),
      ...groupsOrder.filter((g) => g !== 'Agency Support').map((g, i) => {
        const grp = SERVICE_GROUPS.find((x) => x.name === g)!;
        return S('links', { bg: i % 2 ? 'light' : 'white', eyebrow: g, heading: g === 'PPC' ? 'Google Ads & PPC' : g, text: grp.intro, columns: '3', items: SERVICES.filter((s) => s.group === g).map((s) => link(s.name, svcUrl(s), first(s.sub), s.icon)) });
      }),
      cta('Not sure where to start? Analyze your website free', 'See your SEO, speed, mobile and AI search scores in about a minute, with a list of what to fix first.', 'Analyze my website →', '/seo-analyzer'),
    ],
  };
  const mktHub: NewPage = {
    slug: 'marketplace', kind: 'page', title: 'Marketplace Growth Services', sort: 200, published: true, card: {},
    seo: { title: 'Marketplace Growth Services: Amazon, Flipkart, eBay & Etsy', description: 'Marketplace account set-up, listing optimisation, advertising and account management for Amazon, Flipkart, eBay and Etsy sellers.' },
    sections: [
      hero('Marketplace Growth', 'Grow your sales on Amazon, Flipkart, eBay and Etsy', 'Set-up, listing optimisation, advertising and day-to-day account management from a dedicated marketplace team.', { primaryLink: '/marketplace/contact', primaryText: 'Marketplace enquiry →', bullets: [{ text: 'Account set-up & onboarding' }, { text: 'Marketplace SEO & listings' }, { text: 'Sponsored ads management' }, { text: 'Catalogue & account health' }] }),
      S('links', { bg: 'white', eyebrow: 'Choose your platform', heading: 'Marketplaces we work with', columns: '4', items: MARKETPLACE.filter((m) => m.pillar).map((m) => link(m.name.replace(/ (Marketing|Seller & Marketing|Shop & Marketing) Services$/, ''), mktUrl(m), first(m.sub), m.icon)) }),
      S('links', { bg: 'light', eyebrow: 'Services', heading: 'Marketplace services', columns: '3', items: MARKETPLACE.filter((m) => !m.pillar && !m.slug.includes('/')).map((m) => link(m.name, mktUrl(m), first(m.sub), m.icon)) }),
      S('links', { bg: 'white', eyebrow: 'Amazon', heading: 'Amazon services', columns: '4', items: MARKETPLACE.filter((m) => m.slug.startsWith('amazon/')).map((m) => link(m.name, mktUrl(m), '', m.icon)) }),
      S('steps', { bg: 'light', heading: 'How we work', items: MARKETPLACE_STEPS.map(([title, text]) => ({ title, text })) }),
      cta('Talk to our marketplace team', 'Tell us which marketplaces you sell on and what you want to achieve.', 'Marketplace enquiry →', '/marketplace/contact'),
    ],
  };
  const locHub: NewPage = {
    slug: 'locations', kind: 'page', title: 'Locations', sort: 299, published: true, card: {},
    seo: { title: 'Locations We Serve', description: 'Dr. Digital Ads works with businesses in India, the USA, the UK, the UAE, Canada, Australia and worldwide, with offices in Noida, India and Wilmington, Delaware.' },
    sections: [
      hero('Locations', 'Digital marketing for businesses worldwide', 'Our offices are in Noida, India and Wilmington, Delaware, USA. We work with clients in other countries remotely, with clear communication and regular reporting.', { breadcrumb: false }),
      S('links', { bg: 'white', eyebrow: 'Countries', heading: 'Countries we serve', columns: '3', items: [...COUNTRIES.map((c) => link(c.name, `/locations/${c.slug}`, c.markets.split(',')[0] + '.', 'map')), link('Other countries', '/locations/worldwide', 'Remote delivery for businesses anywhere in the world.', 'map')] }),
      S('links', { bg: 'light', eyebrow: 'Cities', heading: 'Cities', columns: '4', items: CITIES.map(([c, city]) => link(city, `/locations/${c}/${kebab(city)}`, COUNTRIES.find((x) => x.slug === c)!.name, 'map')) }),
      S('links', { bg: 'white', eyebrow: 'Services by location', heading: 'Services by location', columns: '3', items: SVC_LOC.map(([p, t]) => link(t, `/locations/${p}`, '', 'map')) }),
      S('links', { bg: 'light', eyebrow: 'Industries by location', heading: 'Industries we help in every market', columns: '4', items: INDUSTRIES.map((x) => link(x.name, `/industries/${x.slug}`, '', x.icon)) }),
      S('offices', { bg: 'white', heading: 'Our offices', showMaps: false }),
      cta('Wherever you are, let’s talk', 'Get a free, no-obligation proposal and analysis report within 24 hours.'),
    ],
  };
  const worldwide: NewPage = {
    slug: 'locations/worldwide', kind: 'page', title: 'Digital Marketing for Businesses Worldwide', sort: 399, published: true, card: {},
    seo: { title: 'Digital Marketing Agency for Businesses Worldwide', description: 'Remote SEO, Google Ads, social media, web development and marketplace growth for businesses in any country.' },
    sections: [
      hero('Locations · Worldwide', 'Digital marketing for businesses anywhere', 'We work remotely with businesses outside our main markets. Tell us where you are and which markets you target, and we will confirm how we can help.'),
      S('cards', { bg: 'white', heading: 'How remote delivery works', columns: '3', numbered: true, items: [{ title: 'Discovery call', text: 'A video call to understand your market, goals and current marketing.' }, { title: 'Proposal', text: 'A written scope, timeline and price before anything starts.' }, { title: 'Regular reporting', text: 'Monthly reports and a live client dashboard, plus agreed check-in calls.' }] }),
      S('links', { bg: 'light', heading: 'Services', columns: '4', items: PILLAR_LINKS() }),
      cta('Tell us where you are', 'We will confirm whether we can serve your market well before proposing any work.'),
    ],
  };
  const indHub: NewPage = {
    slug: 'industries', kind: 'page', title: 'Industries', sort: 600, published: true, card: {},
    seo: { title: 'Industries We Serve', description: 'Digital marketing for eCommerce and D2C, healthcare, B2B, home services, education, real estate and local businesses.' },
    sections: [
      hero('Industries', 'Marketing that understands your industry', 'Every industry has its own buyers, rules and competition. We tailor channels, messaging and proof to yours.', { breadcrumb: false }),
      S('links', { bg: 'white', heading: 'Industries we serve', columns: '3', items: INDUSTRIES.map((x) => link(x.name, `/industries/${x.slug}`, first(x.sub), x.icon)) }),
      cta('Don’t see your industry?', 'We work with many other sectors too. Tell us about your business.'),
    ],
  };
  const acHub: NewPage = {
    slug: 'academy', kind: 'page', title: 'Digital Marketing Academy', sort: 700, published: true, card: {},
    seo: { title: 'Digital Marketing Academy: Courses & Training', description: 'Practical training in Google Ads, SEO, Meta Ads, social media, marketplaces, websites and analytics from Dr. Digital Ads practitioners.' },
    sections: [
      hero('Dr. Digital Ads Academy', 'Learn digital marketing from practitioners', 'Practical, project-based courses in Google Ads, SEO, Meta Ads, social media, marketplaces and analytics.', { breadcrumb: false, primaryText: 'Academy enquiry →', primaryLink: '/academy/contact', secondaryText: '', secondaryLink: '' }),
      S('links', { bg: 'white', eyebrow: 'Courses', heading: 'Choose your course', columns: '3', items: ACADEMY.filter((a) => !a.draft).map((a) => link(a.name, `/academy/${a.slug}`, first(a.sub), a.icon)) }),
      S('cards', { bg: 'light', heading: 'How you learn', columns: '3', numbered: false, items: [{ icon: 'check', title: 'Practical first', text: 'Every module includes hands-on exercises based on real-world campaigns.' }, { icon: 'users', title: 'Taught by practitioners', text: 'Learn from people who plan and run marketing for clients.' }, { icon: 'chart', title: 'Real tools', text: 'Work with Google Ads, GA4, Search Console, Meta Ads Manager and marketplace tools.' }] }),
      S('links', { bg: 'white', heading: 'For students', columns: '3', items: ACADEMY.filter((a) => a.draft).map((a) => link(a.name, `/academy/${a.slug}`, '', a.icon)) }),
      cta('Ready to start learning?', 'Send an enquiry and our academy team will share course details, fees and batch dates.', 'Academy enquiry →', '/academy/contact'),
    ],
  };
  const results: NewPage = {
    slug: 'results', kind: 'page', title: 'Results', sort: 800, published: true, card: {},
    seo: { title: 'Client Results, Case Studies & Testimonials', description: 'Verified case studies, client testimonials and portfolio from Dr. Digital Ads.' },
    sections: [
      hero('Results', 'Results our clients talk about', 'Verified case studies, client testimonials and selected work.', { breadcrumb: false }),
      S('cases', { bg: 'white', heading: 'Featured case studies', items: CASES }),
      S('links', { bg: 'light', heading: 'Explore our results', columns: '3', items: [link('Case Studies', '/case-studies', 'Context, work performed and verified results.', 'chart'), link('Client Testimonials', '/testimonials', 'What our clients say about working with us.', 'star'), link('Portfolio', '/portfolio', 'Selected websites, campaigns and creative.', 'monitor')] }),
      S('links', { bg: 'white', heading: 'Results by service', columns: '4', items: SERVICES.filter((s) => s.pillar).map((s) => link(s.name, svcUrl(s), '', s.icon)) }),
      S('links', { bg: 'light', heading: 'Results by industry', columns: '4', items: INDUSTRIES.map((x) => link(x.name, `/industries/${x.slug}`, '', x.icon)) }),
      cta('Want results like these?', 'Get a free proposal and analysis report within 24 hours.'),
    ],
  };
  const resources: NewPage = {
    slug: 'resources', kind: 'page', title: 'Resources', sort: 900, published: true, card: {},
    seo: { title: 'Marketing Resources: Blog, Tools, FAQs & Glossary', description: 'Free digital marketing resources from Dr. Digital Ads: blog, free website analyzer, FAQs and a marketing glossary.' },
    sections: [
      hero('Resources', 'Free resources to help you grow', 'Practical guides, free tools and straight answers to common marketing questions.', { breadcrumb: false }),
      S('links', { bg: 'white', heading: 'Explore resources', columns: '3', items: [link('Blog', '/blog', 'Practical guides on SEO, ads, AI search and eCommerce.', 'pen'), link('Guides & Downloads', '/resources/guides', 'Checklists and guides you can use straight away.', 'check'), link('Free Marketing Tools', '/tools', 'Analyze your website in about a minute.', 'bolt'), link('FAQs', '/faqs', 'Answers about our services, marketplaces and academy.', 'chat'), link('Glossary', '/resources/glossary', 'Marketing terms explained in plain English.', 'search')] }),
      S('blogList', { bg: 'light', limit: '3', heading: 'Latest from the blog' }),
      cta('Is your website ready for AI search?', 'Run our free website analyzer and get your report in about a minute.', 'Analyze my website →', '/seo-analyzer'),
    ],
  };
  return [svcHub, mktHub, locHub, worldwide, indHub, acHub, results, resources];
}

function companyPages(): NewPage[] {
  const faqSet = (title: string, rows: SvcRow[], bg = 'white') => S('faq', { bg, heading: title, items: rows.flatMap((r) => r.faqs.slice(0, 1).map(([q, a]) => ({ q, a }))).slice(0, 8) });
  const P = (slug: string, title: string, sort: number, published: boolean, seo: any, sections: Sec[]): NewPage => ({ slug, kind: 'page', title, sort, published, card: {}, seo, sections });
  const draftLegal = (slug: string, title: string) => P(slug, title, 990, false, { title, description: `${title} for drdigitalads.com.` }, [
    S('hero', { bg: 'light', breadcrumb: true, heading: title, text: 'Last updated: [date]', badges: [], cardStats: [], bullets: [] }),
    S('richText', { bg: 'white', width: 'narrow', body: `[Publish accurate ${title.toLowerCase()} text, reviewed for the jurisdictions where Dr. Digital Ads actually operates, before making this page live.]` }),
  ]);
  return [
    P('case-studies', 'Case Studies', 810, true, { title: 'Case Studies', description: 'Detailed case studies with context, work performed, timeframe and verified results.' }, [
      hero('Results · Case studies', 'Case studies', 'Context, the work we did and the results it delivered. We only publish verified numbers with client approval.'),
      S('cases', { bg: 'white', heading: 'Featured case studies', items: CASES }),
      S('richText', { bg: 'light', width: 'wide', heading: 'More case studies coming soon', body: 'We are preparing detailed write-ups with client approval. Ask us for examples relevant to your industry during your free consultation.' }),
      cta('Want results like these?', 'Get a free proposal and analysis report within 24 hours.'),
    ]),
    P('testimonials', 'Client Testimonials', 820, true, { title: 'Client Testimonials', description: 'What clients say about working with Dr. Digital Ads.' }, [
      hero('Results · Testimonials', 'What our clients say', 'Feedback shared with permission by businesses we work with.'),
      S('testimonials', { bg: 'white', heading: 'Client testimonials', items: QUOTES }),
      S('stats', { bg: 'blue', items: [{ value: '150+', label: 'Google reviews' }, { value: '50+', label: 'Clutch reviews' }, { value: '50+', label: 'UpCity reviews' }] }),
      cta('Become our next success story', 'Get a free, no-obligation proposal.'),
    ]),
    P('our-process', 'Our Process', 910, true, { title: 'Our Process', description: 'How Dr. Digital Ads works: discovery, strategy, execution, reporting and optimisation.' }, [
      hero('About · Our process', 'How we work', 'A clear, transparent process from first call to ongoing growth, with one dedicated account manager throughout.'),
      S('steps', { bg: 'white', heading: 'Five steps, no surprises', items: [{ title: 'Discovery', text: 'We learn your business, goals, customers and current marketing, and send a free analysis within 24 hours.' }, { title: 'Strategy', text: 'A written plan with channels, priorities, timelines and budget.' }, { title: 'Execution', text: 'Certified specialists launch and manage the work.' }, { title: 'Reporting', text: 'Monthly reports and a live client dashboard.' }, { title: 'Optimisation', text: 'We review results and improve what works, every month.' }] }),
      S('cards', { bg: 'light', heading: 'What you can expect', columns: '3', numbered: false, items: [{ icon: 'users', title: 'One account manager', text: 'Your single point of contact.' }, { icon: 'eye', title: 'Full transparency', text: 'You own your accounts and data.' }, { icon: 'dollar', title: 'No hidden costs', text: 'Scope and pricing agreed in writing.' }] }),
      cta('Start with a free analysis', 'Tell us about your goals and we will reply within one business day.'),
    ]),
    P('team', 'Our Team', 920, false, { title: 'Our Team', description: 'Meet the Dr. Digital Ads team.' }, [
      hero('About · Team', 'Meet the team', '[Add real team members, roles and photos before publishing.]'),
      S('cards', { bg: 'white', heading: 'Leadership', columns: '3', numbered: false, items: [{ icon: 'users', title: '[Name]', text: '[Role and experience]' }, { icon: 'users', title: '[Name]', text: '[Role and experience]' }, { icon: 'users', title: '[Name]', text: '[Role and experience]' }] }),
    ]),
    P('careers', 'Careers', 930, false, { title: 'Careers at Dr. Digital Ads', description: 'Current openings at Dr. Digital Ads.' }, [
      hero('About · Careers', 'Grow your career with us', 'We look for curious, honest people who love solving marketing problems.', { primaryText: 'Send your CV', primaryLink: 'mailto:support@drdigitalads.com', secondaryText: '', secondaryLink: '' }),
      S('cards', { bg: 'white', heading: 'Current openings', columns: '2', numbered: false, items: [{ icon: 'check', title: '[Job title]', text: '[Location · type · short description. List only current openings.]' }] }),
    ]),
    P('faqs', 'FAQs', 940, true, { title: 'Frequently Asked Questions', description: 'Answers about Dr. Digital Ads services, marketplaces, locations and academy.' }, [
      hero('Resources · FAQs', 'Frequently asked questions', 'Straight answers about our services, marketplace growth, how we work across locations, and the academy.'),
      faqSet('Services', SERVICES.filter((s) => s.faqs.length).slice(0, 8)),
      faqSet('Marketplace growth', MARKETPLACE, 'light'),
      S('faq', { bg: 'white', heading: 'Working with us', items: [{ q: 'Do you have offices?', a: 'Yes: in Noida, India and Wilmington, Delaware, USA. We work with clients elsewhere remotely.' }, { q: 'How fast do you respond?', a: 'We reply within one business day and send a free analysis report within 24 hours of your enquiry.' }, { q: 'Do I own my ad accounts and data?', a: 'Yes. Accounts are set up in your name or shared with you, and you keep full access.' }] }),
      S('faq', { bg: 'light', heading: 'Academy', items: [{ q: 'How do I join a course?', a: 'Send an academy enquiry and our team will share course details, fees and batch dates.' }, { q: 'Do I need prior experience?', a: 'Most courses start from the fundamentals; advanced courses say so on their page.' }, { q: 'Are the courses practical?', a: 'Yes. Every course includes hands-on exercises based on real-world campaigns.' }] }),
      cta('Still have questions?', 'Talk to us and get a free, no-obligation proposal.'),
    ]),
    P('tools', 'Free Marketing Tools', 950, true, { title: 'Free Marketing Tools', description: 'Free tools from Dr. Digital Ads, including our website analyzer for SEO, speed, mobile and AI search readiness.' }, [
      hero('Resources · Tools', 'Free marketing tools', 'Tools we built and maintain for business owners and marketers.', { primaryText: 'Open the Website Analyzer →', primaryLink: '/seo-analyzer', secondaryText: '', secondaryLink: '' }),
      S('links', { bg: 'white', heading: 'Available tools', columns: '2', items: [link('Free Website Analyzer', '/seo-analyzer', '39+ real checks across SEO, speed, mobile, AI search, content and security, with a downloadable PDF report.', 'search')] }),
    ]),
    P('resources/guides', 'Guides & Downloads', 960, false, { title: 'Marketing Guides & Downloads', description: 'Practical marketing guides and checklists.' }, [
      hero('Resources · Guides', 'Guides & downloads', '[Add real guides and downloads before publishing.]'),
      S('links', { bg: 'white', heading: 'Guides', columns: '3', items: [link('[Guide title]', '/resources/guides', '[Short description]', 'check')] }),
    ]),
    P('resources/glossary', 'Marketing Glossary', 970, true, { title: 'Digital Marketing Glossary', description: 'Plain-English definitions of SEO, PPC, analytics, AI search and eCommerce marketing terms.' }, [
      hero('Resources · Glossary', 'Digital marketing glossary', 'Common marketing terms explained in plain English.'),
      S('richText', { bg: 'white', width: 'narrow', body: GLOSSARY.map(([t, d]) => `**${t}**  \n${d}`).join('\n\n') }),
      cta('Need help putting this into practice?', 'Talk to our team.'),
    ]),
    P('request-proposal', 'Request a Proposal', 980, true, { title: 'Request a Proposal', description: 'Request a free, no-obligation digital marketing proposal from Dr. Digital Ads.' }, [
      contactSection('Request a free proposal', 'Tell us about your business, goals and budget. A strategist will send a free analysis within 24 hours and a tailored proposal after a short call.', 'proposal', ['SEO', 'AI search', 'Google Ads / PPC', 'Social media', 'Website', 'eCommerce', 'Content', 'Analytics', 'Lead generation'], 'Request your proposal'),
    ]),
    P('marketplace/contact', 'Marketplace Enquiry', 290, true, { title: 'Marketplace Enquiry', description: 'Talk to the Dr. Digital Ads marketplace team about Amazon, Flipkart, eBay and Etsy growth.' }, [
      contactSection('Talk to our marketplace team', 'Tell us which marketplaces you sell on (or plan to), your catalogue size and your goals.', 'marketplace', ['Amazon', 'Flipkart', 'eBay', 'Etsy', 'Other marketplace', 'Account set-up', 'Listings & SEO', 'Advertising'], 'Marketplace enquiry'),
    ]),
    P('academy/contact', 'Academy Enquiry', 790, true, { title: 'Academy Enquiry', description: 'Enquire about Dr. Digital Ads Academy courses, fees and batch dates.' }, [
      contactSection('Enquire about a course', 'Tell us which course interests you and we will share details, fees and upcoming batch dates.', 'academy', ACADEMY.filter((a) => !a.draft).map((a) => a.name), 'Academy enquiry'),
    ]),
    draftLegal('terms', 'Terms of Service'),
    draftLegal('cookie-policy', 'Cookie Policy'),
    draftLegal('disclaimer', 'Disclaimer'),
  ];
}

function industryPage(x: typeof INDUSTRIES[number], i: number): NewPage {
  const all = [...SERVICES.map((s) => ({ key: `services/${s.slug}`, s, url: svcUrl(s) })), { key: 'marketplace', s: { name: 'Marketplace Growth', sub: 'Amazon, Flipkart, eBay and Etsy growth.', icon: 'cart' } as any, url: '/marketplace' }];
  return {
    slug: `industries/${x.slug}`, kind: 'page', title: x.name, sort: 610 + i, published: true, card: {},
    seo: { title: `${x.name} Digital Marketing`, description: x.desc },
    sections: [
      hero('Industries', x.h1, x.sub),
      S('cards', { bg: 'white', eyebrow: 'Common challenges', heading: `What ${x.name.toLowerCase()} businesses face`, columns: '3', numbered: false, items: x.challenges.map((c) => ({ icon: 'check', ...split(c) })) }),
      S('links', { bg: 'light', eyebrow: 'Recommended services', heading: 'How we help', columns: '3', items: x.services.map((k) => all.find((a) => a.key === k)).filter(Boolean).map((a: any) => link(a.s.name, a.url, first(a.s.sub), a.s.icon)) }),
      S('steps', { bg: 'white', heading: 'How we work', items: SERVICE_GROUPS[0].steps.map(([title, text]) => ({ title, text })) }),
      S('faq', { bg: 'light', heading: `${x.name} marketing FAQs`, items: x.faqs.map(([q, a]) => ({ q, a })) }),
      cta(`Grow your ${x.name.toLowerCase()} business`, 'Get a free, no-obligation proposal and analysis within 24 hours.'),
    ],
  };
}

function academyPage(a: typeof ACADEMY[number], i: number): NewPage {
  return {
    slug: `academy/${a.slug}`, kind: 'page', title: a.name, sort: 710 + i, published: !a.draft, card: {},
    seo: { title: a.name, description: a.desc },
    sections: [
      hero('Academy', a.h1, a.sub, { primaryText: 'Academy enquiry →', primaryLink: '/academy/contact', secondaryText: 'All courses', secondaryLink: '/academy' }),
      S('cards', { bg: 'white', eyebrow: a.draft ? 'Details' : 'Curriculum', heading: a.draft ? 'Key information' : 'What you will learn', columns: '3', numbered: !a.draft, items: a.modules.map(split) }),
      S('split', { bg: 'light', heading: 'Who it is for', text: '', bullets: a.who.map((text) => ({ text })), buttonText: 'Send an enquiry', buttonLink: '/academy/contact', imageSide: 'right' }),
      S('faq', { bg: 'white', heading: 'FAQs', items: a.faqs.map(([q, a2]) => ({ q, a: a2 })) }),
      S('links', { bg: 'light', heading: 'More from the academy', columns: '3', items: ACADEMY.filter((x) => x.slug !== a.slug && !x.draft).slice(0, 6).map((x) => link(x.name, `/academy/${x.slug}`, '', x.icon)) }),
      cta('Ready to start learning?', 'Send an enquiry for course details, fees and batch dates.', 'Academy enquiry →', '/academy/contact'),
    ],
  };
}

/** Every new page in the site plan. Existing pages (home, about, contact, portfolio, blog, privacy and the original service pages) are kept. */
export function buildPlanPages(): NewPage[] {
  const pages: NewPage[] = [];
  const groupOf = (g: string) => SERVICE_GROUPS.find((x) => x.name === g)!;
  SERVICES.filter((s) => s.inc.length).forEach((s, i) => pages.push(servicePage(s, {
    base: 'services', steps: VIDEO_SLUGS.includes(s.slug) ? VIDEO_STEPS : groupOf(s.group).steps, related: SERVICES.filter((x) => x.group === s.group && x.slug !== s.slug).concat(SERVICES.filter((x) => x.pillar && x.group !== s.group)),
    contact: '/contact', sort: 10 + i, published: s.slug !== 'white-label-digital-marketing', eyebrow: s.group === 'PPC' ? 'Google Ads & PPC' : s.group,
  })));
  MARKETPLACE.forEach((s, i) => pages.push(servicePage(s, {
    base: 'marketplace', steps: MARKETPLACE_STEPS, related: MARKETPLACE.filter((x) => x.slug !== s.slug && (x.group === s.group || x.pillar)), contact: '/marketplace/contact', sort: 210 + i, published: true, eyebrow: `Marketplace · ${s.group}`,
  })));
  INDUSTRIES.forEach((x, i) => pages.push(industryPage(x, i)));
  ACADEMY.forEach((a, i) => pages.push(academyPage(a, i)));
  COUNTRIES.forEach((c, i) => pages.push(countryPage(c, i)));
  CITIES.forEach(([c, city], i) => pages.push(cityPage(COUNTRIES.find((x) => x.slug === c)!, city, i)));
  SVC_LOC.forEach((row, i) => pages.push(serviceLocationPage(row, i)));
  pages.push(...hubPages(), ...companyPages());
  // Final content for pages that started as drafts (see finish.ts)
  const fin = new Map(buildFinalPages().map((p) => [p.slug, p]));
  const out = pages.map((p) => fin.get(p.slug) || (FINAL_PUBLISH.includes(p.slug) ? { ...p, published: true } : p));
  return out;
}

/* ---------------- Header mega menu & footer ---------------- */
const L = (label: string, url: string) => ({ label, url });
const svcLinks = (slugs: string[]) => slugs.map((s) => { const x = SERVICES.find((y) => y.slug === s)!; return L((s === 'seo' ? 'SEO Services' : x.name).replace(/ Services$/, s === 'seo' ? ' Services' : '').replace('Generative Engine Optimization (GEO)', 'Generative Engine Optimization').replace('Answer Engine Optimization (AEO)', 'Answer Engine Optimization'), `/services/${s}`); });

/** Services menu columns for the Creative and PR pages (also used by the migration that updates live menus). */
export function NAV_CREATIVE_PR_COLUMNS() {
  return [
    { title: 'Creative & Video', links: svcLinks(['creative-design', 'graphic-design', 'social-media-design', 'ad-creative-design', 'logo-brand-identity', 'product-image-editing', 'video-production-editing', 'reels-shorts-creation', 'motion-graphics-animation']) },
    { title: 'PR & Media', links: svcLinks(['pr-media-marketing', 'public-relations', 'digital-pr', 'press-release-distribution', 'media-relations', 'online-reputation-management', 'influencer-marketing', 'thought-leadership']) },
  ];
}
export const NAV_CONTENT_GROWTH = () => ({ title: 'Content & Growth', links: svcLinks(['content-marketing', 'seo-content-writing', 'lead-generation', 'email-sms-marketing', 'whatsapp-marketing', 'off-page-seo', 'on-page-seo', 'international-seo']) });

export const PLAN_NAV = [
  { label: 'Services', url: '/services', columns: [
    { title: 'SEO', links: svcLinks(['seo', 'local-seo', 'technical-seo', 'ecommerce-seo', 'shopify-seo', 'seo-audit']) },
    { title: 'Google Ads & PPC', links: svcLinks(['google-ads', 'google-search-ads', 'google-shopping-ads', 'youtube-display-ads', 'microsoft-ads', 'remarketing']) },
    { title: 'Social Media', links: svcLinks(['social-media-marketing', 'meta-ads', 'linkedin-marketing', 'facebook-instagram-management']) },
    { title: 'AI Search', links: svcLinks(['geo', 'aeo', 'ai-search-optimization']) },
    { title: 'Web Development', links: svcLinks(['website-development', 'wordpress-development', 'shopify-development', 'ecommerce-website-development', 'landing-page-design']) },
    { title: 'eCommerce & Analytics', links: svcLinks(['ecommerce-marketing', 'product-feed-management', 'conversion-rate-optimization', 'ga4-gtm', 'conversion-tracking', 'analytics-reporting']) },
    ...NAV_CREATIVE_PR_COLUMNS(),
    { title: 'Content & Growth', links: svcLinks(['content-marketing', 'seo-content-writing', 'lead-generation', 'email-sms-marketing', 'whatsapp-marketing', 'off-page-seo', 'on-page-seo', 'international-seo']) },
  ] },
  { label: 'Marketplace', url: '/marketplace', columns: [
    { title: 'Platforms', links: [L('Amazon', '/marketplace/amazon'), L('Flipkart', '/marketplace/flipkart'), L('eBay', '/marketplace/ebay'), L('Etsy', '/marketplace/etsy'), L('Other Marketplaces', '/marketplace/other-marketplaces')] },
    { title: 'Services', links: [L('Account Setup & Onboarding', '/marketplace/account-setup'), L('Account Management', '/marketplace/account-management'), L('Marketplace SEO & Listings', '/marketplace/seo-listing-optimization'), L('Marketplace Ads', '/marketplace/marketplace-ads'), L('Catalog & Feed Management', '/marketplace/catalog-management'), L('Conversion Optimization', '/marketplace/conversion-optimization')] },
    { title: 'Amazon', links: [L('Seller Central Setup', '/marketplace/amazon/seller-central-setup'), L('Amazon SEO & Listings', '/marketplace/amazon/seo-listing-optimization'), L('Amazon PPC', '/marketplace/amazon/ppc-management'), L('A+ Content & Brand Store', '/marketplace/amazon/a-plus-brand-store'), L('Marketplace Enquiry', '/marketplace/contact')] },
  ] },
  { label: 'Locations', url: '/locations', columns: [
    { title: 'Countries', links: [...COUNTRIES.map((c) => L(c.name, `/locations/${c.slug}`)), L('Other Countries', '/locations/worldwide')] },
    { title: 'Cities', links: CITIES.map(([c, city]) => L(city, `/locations/${c}/${kebab(city)}`)) },
    { title: 'Services by Location', links: SVC_LOC.map(([p, t]) => L(t, `/locations/${p}`)) },
  ] },
  { label: 'Industries', url: '/industries', columns: [{ title: 'Industries', links: INDUSTRIES.map((x) => L(x.name, `/industries/${x.slug}`)) }] },
  { label: 'Academy', url: '/academy', columns: [
    { title: 'Courses', links: ACADEMY.filter((a) => !a.draft).map((a) => L(a.name.replace(' Marketing Training', ' Training').replace('Marketplace Selling & Marketing Training', 'Marketplace Training'), `/academy/${a.slug}`)) },
    { title: 'Students', links: [...ACADEMY.filter((a) => a.draft).map((a) => L(a.name, `/academy/${a.slug}`)), L('Academy Enquiry', '/academy/contact')] },
  ] },
  { label: 'Results', url: '/results', columns: [{ title: 'Results', links: [L('Case Studies', '/case-studies'), L('Client Testimonials', '/testimonials'), L('Portfolio', '/portfolio')] }] },
  { label: 'Resources', url: '/resources', columns: [{ title: 'Resources', links: [L('Blog', '/blog'), L('Guides & Downloads', '/resources/guides'), L('Free Website Analyzer', '/seo-analyzer'), L('FAQs', '/faqs'), L('Glossary', '/resources/glossary')] }] },
  { label: 'About', url: '/about', columns: [{ title: 'Company', links: [L('About Dr. Digital Ads', '/about'), L('Our Process', '/our-process'), L('Team', '/team'), L('Careers', '/careers'), L('Contact', '/contact')] }] },
  { label: 'Contact', url: '/contact', columns: [{ title: 'Get in touch', links: [L('Contact Form', '/contact'), L('Request a Proposal', '/request-proposal'), L('Book a Consultation', '/contact'), L('Marketplace Enquiry', '/marketplace/contact'), L('Academy Enquiry', '/academy/contact')] }] },
];

export const PLAN_FOOTER = [
  { title: 'Services', links: [L('SEO Services', '/services/seo'), L('Generative Engine Optimization', '/services/geo'), L('Google Ads Management', '/services/google-ads'), L('Social Media Marketing', '/services/social-media-marketing'), L('Website Development', '/services/website-development'), L('eCommerce Marketing', '/services/ecommerce-marketing'), L('Lead Generation', '/services/lead-generation'), L('All services', '/services')] },
  { title: 'Marketplace', links: [L('Marketplace Growth', '/marketplace'), L('Amazon', '/marketplace/amazon'), L('Flipkart', '/marketplace/flipkart'), L('eBay', '/marketplace/ebay'), L('Etsy', '/marketplace/etsy')] },
  { title: 'Locations', links: [...COUNTRIES.map((c) => L(c.name, `/locations/${c.slug}`)), L('All locations', '/locations')] },
  { title: 'Academy', links: [L('Academy', '/academy'), L('Google Ads Training', '/academy/google-ads-training'), L('SEO Training', '/academy/seo-training'), L('Meta Ads Training', '/academy/meta-ads-training'), L('Admissions', '/academy/admissions'), L('Student Resources', '/academy/student-resources')] },
  { title: 'Company', links: [L('About us', '/about'), L('Our Process', '/our-process'), L('Case Studies', '/case-studies'), L('Blog', '/blog'), L('Free Website Analyzer', '/seo-analyzer'), L('Contact', '/contact'), L('Client login', '/login')] },
];

export const PLAN_FOOTER_BOTTOM = [L('Privacy Policy', '/privacy-policy'), L('Terms', '/terms'), L('Cookie Policy', '/cookie-policy'), L('Disclaimer', '/disclaimer'), L('Sitemap', '/sitemap.xml')];

export { RENAMES, FEATURED } from './services';
