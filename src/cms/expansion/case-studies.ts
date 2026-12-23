/**
 * Client case studies (Results → Case Studies / Portfolio).
 * Copy describes each client's business (from their public website) and the scope of work Dr. Digital Ads delivers.
 * No performance numbers are invented: the "results" list stays empty until real, client-approved figures are added in the admin.
 */

type Svc = 'web' | 'maint' | 'seo' | 'smo' | 'gads' | 'meta' | 'brand' | 'content';

const SVC: Record<Svc, { name: string; url: string; icon: string }> = {
  web: { name: 'Website Design & Development', url: '/services/website-development', icon: 'monitor' },
  maint: { name: 'Website Maintenance', url: '/services/website-development', icon: 'shield' },
  seo: { name: 'SEO', url: '/services/seo', icon: 'search' },
  smo: { name: 'Social Media Marketing', url: '/services/social-media-marketing', icon: 'users' },
  gads: { name: 'Google Ads', url: '/services/google-ads', icon: 'chart' },
  meta: { name: 'Meta Ads', url: '/services/meta-ads', icon: 'trend' },
  brand: { name: 'Branding', url: '/services/logo-brand-identity', icon: 'sparkle' },
  content: { name: 'Content Creation', url: '/services/content-marketing', icon: 'pen' },
};

export interface CaseStudy {
  slug: string; name: string; short?: string; url: string; domain: string;
  industry: string; location: string; platform?: string;
  services: Svc[];
  headline: string; summary: string; about: string; brief: string;
  work: { svc: Svc; title?: string; text: string }[];
}

export const CASE_STUDIES: CaseStudy[] = [
  {
    slug: 'safety-xpress', name: 'Safety Xpress', url: 'https://safetyxpress.com.au/', domain: 'safetyxpress.com.au',
    industry: 'Workplace safety equipment · eCommerce', location: 'Australia', platform: 'BigCommerce',
    services: ['seo', 'smo', 'gads', 'meta'],
    headline: 'Safety Xpress: search, social and paid ads for an Australian safety equipment store',
    summary: 'SEO, social media and Google & Meta Ads for a national online store selling bollards, wheel stops, signage and workplace safety gear.',
    about: 'Safety Xpress supplies workplace safety equipment across Australia, from bollards and wheel stops to tactile indicators, signage and PPE. It sells online and runs warehouses and showrooms in Melbourne, the Gold Coast, Port Adelaide and two NSW locations.',
    brief: 'With a large catalogue and buyers ranging from councils and schools to warehouses and construction firms, the store needed steady visibility for high-intent product searches, and paid campaigns that bring in buyers who are ready to order.',
    work: [
      { svc: 'seo', text: 'Category and product page optimisation across a large catalogue, technical health checks, and content that answers the questions buyers search for before they order.' },
      { svc: 'smo', text: 'Regular posts across the brand\'s social channels that show products in real settings, promote offers and keep the store in front of trade and business buyers.' },
      { svc: 'gads', text: 'Search and Shopping campaigns structured around product categories, with budget focused on the searches most likely to turn into orders.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns for product promotions, plus remarketing to visitors who browsed but did not buy.' },
    ],
  },
  {
    slug: 'astro-nupur', name: 'Astro Nupur', url: 'https://www.astronupur.com/', domain: 'astronupur.com',
    industry: 'Astrology consultations', location: 'New Delhi, India · clients worldwide', platform: 'WordPress',
    services: ['brand', 'web', 'seo', 'smo', 'gads', 'meta'],
    headline: 'Astro Nupur: brand, website and growth marketing for an astrology practice',
    summary: 'Branding, a new website, SEO, social media and Google & Meta Ads for a New Delhi astrologer serving clients in India and abroad.',
    about: 'Astro Nupur is the practice of astrologer Nupur, based in Karol Bagh, New Delhi. She offers Vedic astrology, numerology, tarot, handwriting analysis, kundali matching and online courses, with consultations by phone and online for clients in India and overseas.',
    brief: 'The practice needed a professional brand and a website that explains a wide range of services clearly, takes bookings, and can be found by people searching for astrology consultations in India and in markets like the US, UK and UAE.',
    work: [
      { svc: 'brand', text: 'A brand identity and visual style used across the website, social media and ads, so the practice looks the same everywhere.' },
      { svc: 'web', text: 'A service-led website with a page for each consultation type, free astrology tools, horoscope sections, a blog, and online booking and payment.' },
      { svc: 'seo', text: 'Service pages, city pages and regular articles built around what people search for, from kundali matching to career and marriage questions.' },
      { svc: 'smo', text: 'Content on Facebook, Instagram, YouTube and X that shares forecasts, tips and videos and points followers to consultations.' },
      { svc: 'gads', text: 'Search campaigns for consultation-intent keywords, aimed at both Indian and overseas audiences.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns that promote consultations and courses and re-engage past visitors.' },
    ],
  },
  {
    slug: 'amat', name: 'Austin Medical Assistant Training (AMAT)', short: 'AMAT Healthcare Institute', url: 'https://amat.edu/', domain: 'amat.edu',
    industry: 'Healthcare career education', location: 'Forest Hills, Queens, New York, USA', platform: 'WordPress',
    services: ['brand', 'web', 'seo', 'smo', 'gads', 'meta'],
    headline: 'AMAT: website, branding and enrolment marketing for a New York healthcare school',
    summary: 'A new website, branding, SEO, social media and Google & Meta Ads for a medical assistant and healthcare career school in Queens, NY.',
    about: 'AMAT (Austin Medical Assistant Training) is a healthcare career school in Forest Hills, Queens, New York. It offers Medical Assistant and Diagnostic Medical Sonographer programs, plus courses in phlebotomy, EKG, medical billing and coding, CNA and patient care technician training.',
    brief: 'The school needed to reach people in New York who are looking for a healthcare career, explain its programs, class schedules and financial aid clearly, and turn that interest into enquiries and enrolments.',
    work: [
      { svc: 'brand', text: 'A consistent visual identity across the website, social profiles and ad creatives.' },
      { svc: 'web', text: 'A program-led website with a page for every course, class schedules, financial aid and admissions information, and an information request form on the home page.' },
      { svc: 'seo', text: 'Program and local pages built around searches like medical assistant or phlebotomy training in NYC and Queens, supported by regular articles.' },
      { svc: 'smo', text: 'Content on Facebook, Instagram, YouTube and TikTok featuring programs, student life and enrolment dates.' },
      { svc: 'gads', text: 'Search campaigns for people in the New York area who are looking for healthcare training programs.' },
      { svc: 'meta', text: 'Facebook and Instagram lead campaigns promoting programs and upcoming class start dates.' },
    ],
  },
  {
    slug: 'derma-with-me', name: 'DermaWithMe', url: 'https://dermawithme.com/', domain: 'dermawithme.com',
    industry: 'Dermatology & aesthetics clinic', location: 'Clinic and online consultations', platform: 'WordPress',
    services: ['web', 'content', 'smo'],
    headline: 'DermaWithMe: website, content and social media for a skin and hair clinic',
    summary: 'Website design and development, content creation and social media management for a dermatology and aesthetics clinic.',
    about: 'DermaWithMe is a dermatology and aesthetics clinic offering skin, hair and cosmetic treatments, from acne and pigmentation care to laser hair reduction, PRP, HIFU and anti-ageing procedures, with both clinic and online consultations.',
    brief: 'The clinic needed a website that presents a long list of treatments clearly and makes booking easy, plus regular content that builds trust with people researching skin and hair concerns.',
    work: [
      { svc: 'web', text: 'A treatment-led website with sections for skin care, hair care, aesthetics and individual treatments, plus testimonials, a blog and WhatsApp booking.' },
      { svc: 'content', text: 'Treatment pages, blog articles and social media creatives written in clear, patient-friendly language.' },
      { svc: 'smo', text: 'Management of the clinic\'s Instagram and other social channels with treatment explainers, behind-the-scenes clinic content and booking prompts.' },
    ],
  },
  {
    slug: 'kalki-fashion', name: 'KALKI Fashion', url: 'https://www.kalkifashion.com/', domain: 'kalkifashion.com',
    industry: 'Luxury Indian ethnic wear', location: 'India · ships worldwide', platform: 'Shopify',
    services: ['brand'],
    headline: 'KALKI Fashion: branding support for a luxury Indian ethnic wear label',
    summary: 'Branding work for a luxury Indian occasion wear brand that sells online worldwide and through stores across India.',
    about: 'KALKI Fashion sells luxury Indian ethnic and occasion wear for women, men and kids, including sarees, lehengas, salwar kameez and bridal wear. It sells through its website, which ships internationally, and through stores in Indian cities.',
    brief: 'With a large catalogue, frequent new collections and an international audience, the brand needed creative that stays premium and consistent across collections, campaigns and channels.',
    work: [
      { svc: 'brand', title: 'Brand consistency', text: 'Creative direction that keeps collection launches and campaign visuals aligned with KALKI\'s premium positioning.' },
      { svc: 'brand', title: 'Channel-ready brand assets', text: 'Brand assets prepared for the website, social media and marketing campaigns, so every touchpoint feels like the same label.' },
    ],
  },
  {
    slug: 'the-mola-fashion', name: 'The Mola Fashion', url: 'https://themolafashion.com/', domain: 'themolafashion.com',
    industry: 'Indian occasion & festive wear · eCommerce', location: 'USA, UK, UAE and India', platform: 'Shopify',
    services: ['maint', 'seo', 'smo', 'gads', 'meta', 'brand'],
    headline: 'The Mola: store care, SEO, social and ads for a California-designed fashion label',
    summary: 'Website maintenance, SEO, social media, Google & Meta Ads and branding for an Indian occasion wear brand selling in the US, UK, UAE and India.',
    about: 'The Mola Fashion is an occasion and festive wear label, designed in California and crafted in India. It sells lehengas, sarees, kurta sets and co-ord sets through its Shopify store, with prices in USD, GBP, AED and INR.',
    brief: 'Selling to several countries from one store means the site has to stay fast and reliable, collections need to be found in search, and campaigns need to reach the Indian diaspora and fashion buyers in each market.',
    work: [
      { svc: 'maint', text: 'Ongoing Shopify maintenance: collection and product updates, theme fixes, app checks and speed upkeep.' },
      { svc: 'seo', text: 'Collection and product page optimisation for occasion wear searches, with content that supports seasonal edits.' },
      { svc: 'smo', text: 'Instagram and Facebook content for new drops, seasonal edits and styling ideas.' },
      { svc: 'gads', text: 'Google Search and Shopping campaigns for priority collections in the store\'s key markets.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns for collection launches, plus remarketing to recent visitors.' },
      { svc: 'brand', text: 'Brand and creative support that keeps the label\'s "designed in California, crafted in India" story consistent across channels.' },
    ],
  },
  {
    slug: 'naaz-by-nazia', name: 'Naaz By Nazia', url: 'https://naazbynazia.com/', domain: 'naazbynazia.com',
    industry: 'Pakistani designer wear boutique · eCommerce', location: 'Upland, California · USA & Canada', platform: 'Shopify',
    services: ['maint', 'seo', 'smo', 'gads', 'meta', 'brand'],
    headline: 'Naaz By Nazia: store care, SEO, social and ads for a Pakistani designer wear boutique',
    summary: 'Website maintenance, SEO, social media, Google & Meta Ads and branding for a California boutique selling Pakistani designer wear across the USA and Canada.',
    about: 'Naaz By Nazia is an online boutique in Upland, California that resells Pakistani designer brands such as Maria B, Baroque, Asim Jofa and Nureh. It sells wedding, formal and party wear plus khussa, clutches and jewellery, with ready-to-ship items delivered in 3-5 days.',
    brief: 'Shoppers in the USA and Canada search by brand, occasion and style, so the boutique needed its catalogue kept up to date, strong visibility for brand and occasion searches, and campaigns that highlight fast local delivery.',
    work: [
      { svc: 'maint', text: 'Store maintenance including new arrivals, collection updates, fixes and regular checks so the shop runs smoothly.' },
      { svc: 'seo', text: 'Brand, occasion and product page optimisation for searches like Pakistani wedding dresses and designer suits in the USA.' },
      { svc: 'smo', text: 'Instagram, Facebook and TikTok content for new arrivals, ready-to-ship styles and customer looks.' },
      { svc: 'gads', text: 'Search and Shopping campaigns for designer brands and occasions across the USA and Canada.' },
      { svc: 'meta', text: 'Facebook and Instagram campaigns for new arrivals, plus remarketing to shoppers who viewed products.' },
      { svc: 'brand', text: 'Branding support that keeps the boutique\'s look consistent across the store, social channels and ads.' },
    ],
  },
];

export const caseUrl = (c: CaseStudy) => `/case-studies/${c.slug}`;
export const caseImage = (c: CaseStudy) => `/case-studies/${c.slug}.webp`;
export const caseThumb = (c: CaseStudy) => `/case-studies/${c.slug}-thumb.webp`;
export const caseServiceNames = (c: CaseStudy) => c.services.map((s) => SVC[s].name);

/** Card data for the caseGrid section. */
export function caseCards(exclude?: string, limit?: number) {
  const rows = CASE_STUDIES.filter((c) => c.slug !== exclude).map((c) => ({
    image: caseThumb(c), name: c.name, industry: c.industry, location: c.location, domain: c.domain,
    services: caseServiceNames(c).join(', '), summary: c.summary, link: caseUrl(c),
  }));
  return limit ? rows.slice(0, limit) : rows;
}

const S = (type: string, data: any) => ({ type, data });

const LOWER: Record<Svc, string> = { web: 'web design and development', maint: 'website maintenance', seo: 'SEO', smo: 'social media', gads: 'Google Ads', meta: 'Meta Ads', brand: 'branding', content: 'content creation' };
function channelList(c: CaseStudy) {
  const names = c.services.map((s) => LOWER[s]);
  return names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}` : names[0];
}

/** The next three case studies after this one, wrapping around the list. */
function related(slug: string) {
  const i = CASE_STUDIES.findIndex((c) => c.slug === slug);
  const order = [...CASE_STUDIES.slice(i + 1), ...CASE_STUDIES.slice(0, i)].slice(0, 3).map((c) => c.slug);
  return caseCards(slug).filter((x) => order.includes(x.link.split('/').pop()!)).sort((a, b) => order.indexOf(a.link.split('/').pop()!) - order.indexOf(b.link.split('/').pop()!));
}

export function caseStudyPage(c: CaseStudy, sort: number) {
  return {
    slug: `case-studies/${c.slug}`, kind: 'page', title: c.name, sort, published: true, card: {},
    seo: { title: `${c.short || c.name} Case Study`, description: c.summary.slice(0, 158), ogImage: `/case-studies/${c.slug}-og.jpg` },
    sections: [
      S('hero', { bg: 'light', breadcrumb: true, eyebrow: `Case study · ${c.industry.split(' · ')[0]}`, heading: c.headline, text: c.summary,
        image: caseImage(c), primaryText: 'Get a free proposal →', primaryLink: '/contact', secondaryText: 'All case studies', secondaryLink: '/portfolio', badges: [], cardStats: [], bullets: [] }),
      S('caseOverview', { bg: 'white', client: c.name, industry: c.industry, location: c.location, platform: c.platform || '', website: c.url,
        services: c.services.map((s) => ({ name: SVC[s].name, link: SVC[s].url })),
        aboutHeading: 'About the client', about: c.about, briefHeading: 'The brief', brief: c.brief, results: [] }),
      S('cards', { bg: 'light', eyebrow: 'What we did', heading: c.work.length > 1 ? 'The work, channel by channel' : 'The work', columns: c.work.length % 3 === 0 ? '3' : '2', numbered: false,
        items: c.work.map((w) => ({ icon: SVC[w.svc].icon, title: w.title || SVC[w.svc].name, text: w.text })) }),
      S('steps', { bg: 'white', eyebrow: 'How we worked', heading: 'Our approach', items: [
        { title: 'Audit', text: 'We reviewed the brand, website, competitors and existing marketing to find the biggest gaps and quickest wins.' },
        { title: 'Plan', text: 'A written plan with priorities, timelines and budget for each channel, agreed with the client before any work started.' },
        { title: 'Deliver', text: `Our specialists delivered the ${channelList(c)} work, with one account manager as the single point of contact.` },
        { title: 'Report & improve', text: 'Regular reporting and reviews, so the work keeps improving based on what the data shows.' },
      ] }),
      S('caseGrid', { bg: 'light', eyebrow: 'More work', heading: 'Other case studies', featured: false, items: related(c.slug), buttonText: 'View all case studies →', buttonLink: '/portfolio' }),
      S('cta', { style: 'dark', heading: 'Want a plan like this for your brand?', text: 'Tell us about your business and get a free proposal and analysis report within 24 hours.', buttonText: 'Get My Free Proposal →', buttonLink: '/contact' }),
    ],
  };
}

export const caseStudyPages = () => CASE_STUDIES.map((c, i) => caseStudyPage(c, 811 + i));

export function portfolioSections(quotes: any[]) {
  return [
    S('hero', { bg: 'light', eyebrow: 'Portfolio & case studies', heading: 'Our work, client by client', text: 'Websites, SEO, social media, ads and branding for brands in Australia, the USA and India. Open any project to see the brief and the work we delivered.', badges: [], cardStats: [], bullets: [] }),
    S('caseGrid', { bg: 'white', eyebrow: 'Case studies', heading: 'Featured projects', text: '', featured: true, items: caseCards() }),
    ...(quotes.length ? [S('testimonials', { bg: 'light', heading: 'What our clients say', items: quotes })] : []),
    S('cta', { style: 'blue', heading: 'Want to be our next case study?', text: 'Get a free proposal and analysis report within 24 hours.', buttonText: 'Get My Free Proposal →', buttonLink: '/contact' }),
  ];
}
