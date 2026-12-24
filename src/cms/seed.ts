import type { CodeSettings, SeoSettings, SiteSettings } from './schema';
import { HOME_FAQ } from './expansion/home-faq';

let n = 0;
const sid = () => `s${(++n).toString(36)}${Math.random().toString(36).slice(2, 7)}`;
const S = (type: string, data: Record<string, any>) => ({ id: sid(), type, data });

export const SEED_SITE: SiteSettings = {
  siteName: 'Dr. Digital Ads',
  logo: '/logo.png',
  tagline: 'Digital marketing agency driven by creativity, data and strong partnership.',
  phones: [{ label: 'USA', number: '+1 302-520-2346' }, { label: 'India', number: '+91 92123 89139' }],
  emails: [{ label: 'Support', email: 'support@drdigitalads.com' }],
  offices: [
    { label: 'United States', city: 'Wilmington, Delaware', address: '2604 Whittier Place, Wilmington, Delaware 19808', phone: '+1 302-520-2346' },
    { label: 'India', city: 'Noida, Uttar Pradesh', address: '111, F Block, Sector 8, Noida, Uttar Pradesh 201301', phone: '+91 84470 43235' },
  ],
  socials: [
    { name: 'Facebook', url: 'https://facebook.com/drdigitalads' },
    { name: 'Instagram', url: 'https://instagram.com/dr.digitalads/' },
    { name: 'YouTube', url: 'https://youtube.com/@Dr.DigitalAds' },
    { name: 'Pinterest', url: 'https://in.pinterest.com/drdigitaladsagency/' },
  ],
  nav: [
    { label: 'Services', url: '/services' },
    { label: 'Portfolio', url: '/portfolio' },
    { label: 'About us', url: '/about' },
    { label: 'Blog', url: '/blog' },
    { label: 'Contact', url: '/contact' },
    { label: 'Free Website Analyzer', url: '/seo-analyzer', highlight: true },
  ],
  topbarText: 'Certified Google & Meta Ads experts · 24/7 support',
  headerButton: { text: 'Get Free Proposal', url: '/contact' },
  analyzerButton: { text: 'Free Website Audit', url: '/seo-analyzer' },
  footerAbout: 'Data-driven digital marketing for brands in the USA, India and worldwide. A Gstar Infotech company.',
  footerColumns: [
    { title: 'Services', links: [
      { label: 'Search Engine Optimization', url: '/services/seo' }, { label: 'Pay Per Click', url: '/services/ppc' },
      { label: 'eCommerce Marketing', url: '/services/ecommerce-marketing' }, { label: 'Social Media Management', url: '/services/social-media' },
      { label: 'Web Design & Development', url: '/services/web-design' }, { label: 'Link Building', url: '/services/link-building' },
    ] },
    { title: 'Company', links: [
      { label: 'About us', url: '/about' }, { label: 'Portfolio & testimonials', url: '/portfolio' }, { label: 'Blog', url: '/blog' },
      { label: 'Contact', url: '/contact' }, { label: 'Free Website Analyzer', url: '/seo-analyzer' }, { label: 'Client login', url: '/login' },
    ] },
  ],
  copyright: '© {year} Dr. Digital Ads, a Gstar Infotech company. All rights reserved.',
  parentCompany: { name: 'Gstar Infotech', url: 'https://gstarinfotech.com/' },
  whatsapp: { number: '+91-922-032-6611', label: 'Chat on WhatsApp', message: 'Hi Gstar Infotech, I found you on the Dr. Digital Ads website and would like to know more.' },
};

export const SEED_SEO: SeoSettings = {
  titleTemplate: '%s | Dr. Digital Ads',
  defaultTitle: 'Dr. Digital Ads – Digital Marketing Agency in USA & India',
  defaultDescription: 'SEO, Google & Meta Ads, eCommerce marketing, social media and web design. Certified experts, 24/7 support and no hidden costs.',
  defaultOgImage: '/logo.png',
  siteUrl: 'https://drdigitalads.com',
  orgType: 'ProfessionalService',
};

export const SEED_CODE: CodeSettings = {
  head: '<!-- Paste Google Analytics / Tag Manager / Search Console / Meta Pixel code here -->',
  bodyStart: '',
  bodyEnd: '',
};

const REVIEW_BADGES = [{ value: '150+', label: 'Google reviews' }, { value: '50+', label: 'Clutch reviews' }, { value: '50+', label: 'UpCity reviews' }];
const QUOTES = [
  { quote: 'Dr. Digital Ads is a much needed blessing and exceeded our expectations in every way.', name: 'Marci Wiersma', role: 'Broker, About Roatan Real Estate' },
  { quote: 'These guys are incredible.', name: 'Whitney Wells Lewis', role: 'Practice Manager, PARC Urology' },
  { quote: 'Working with the Dr. Digital Ads team has been a most pleasant experience!', name: 'Chad Montgomery', role: 'CEO, Accurate Leak and Line' },
];
const CASES = [
  { name: 'Farah', tag: 'SEO · Lead generation', s1: '+664%', l1: 'Organic traffic', s2: '+360%', l2: 'Online leads' },
  { name: 'Nationwide Construction', tag: 'PPC · Conversion optimization', s1: '+800%', l1: 'Online leads', s2: '+640%', l2: 'Conversion rate' },
];
const STEPS = [
  { title: 'Diagnose', text: 'A deep audit of your website, ads, competitors and market to find what is really holding growth back.' },
  { title: 'Prescribe', text: 'A custom, industry-specific strategy with clear goals, channels and a transparent budget.' },
  { title: 'Treat', text: 'Certified specialists launch and optimize SEO, ads, content and web work, week after week.' },
  { title: 'Monitor', text: 'Live reporting and a dedicated account manager, so you always see the results and the next steps.' },
];

interface Svc {
  slug: string; name: string; icon: string; cardText: string; tags: string[]; eyebrow: string; h1: string; sub: string; gets: string[];
  incTitle: string; includes: [string, string][]; steps: [string, string, string, string]; proof?: typeof CASES[number] & { title: string };
  cta: string; faqs: [string, string][]; seoTitle: string; seoDesc: string;
}

const SERVICES: Svc[] = [
  { slug: 'digital-marketing-strategy', name: 'Digital Marketing Strategy', icon: 'chart', cardText: 'A data-backed roadmap for your goals, audience and budget.', tags: ['Audits', 'Planning', 'Analytics'],
    eyebrow: 'Digital marketing strategy', h1: 'A clear growth plan, built on your data', sub: 'Stop guessing where to spend. We study your market, competitors and numbers, then map out exactly which channels will grow your business and how fast.',
    gets: ['Full marketing and competitor audit', 'Channel mix and budget plan', '90-day action roadmap', 'KPIs and reporting set-up'], incTitle: 'Everything you need to market with confidence',
    includes: [['Business & goal workshop', 'We learn your offer, margins, customers and targets before we recommend anything.'], ['Competitor analysis', 'See what your competitors rank for, spend on and say, and where they are weak.'], ['Audience & buyer personas', 'Who buys, why they buy and where they spend time online.'], ['Channel & budget plan', 'The right mix of SEO, ads, social and content for your budget.'], ['Funnel & conversion review', 'Find the leaks between first click and final sale.'], ['Measurement set-up', 'Analytics, conversion tracking and dashboards you can trust.']],
    steps: ['Audit your website, ads, analytics and competitors.', 'Build a channel plan with clear goals and budget.', 'Launch the first 90 days of priority actions.', 'Review results monthly and adjust the plan.'],
    cta: 'Ready for a plan that actually works?', faqs: [['How long does it take?', 'You get your free analysis report within 24 hours. The complete strategy and 90-day roadmap is ready in 2–3 weeks.'], ['Who is a strategy engagement for?', 'Businesses that are spending on marketing without clear results, or that are about to launch or scale and want a plan first.'], ['Do you also carry out the plan?', 'Yes. Most clients ask our team to execute the strategy, but the plan is yours to keep either way.']],
    seoTitle: 'Digital Marketing Strategy Services', seoDesc: 'Data-backed digital marketing strategy: audits, competitor analysis, channel and budget plan, and a 90-day roadmap. Free analysis within 24 hours.' },
  { slug: 'seo', name: 'Search Engine Optimization', icon: 'search', cardText: 'Rank higher on Google and AI search and grow organic leads.', tags: ['Local SEO', 'Technical SEO', 'Enterprise audit'],
    eyebrow: 'Search engine optimization', h1: 'Rank higher. Get found. Win more customers.', sub: 'SEO that brings steady, compounding organic traffic from Google and AI search, with honest reporting on every keyword, lead and sale.',
    gets: ['Technical SEO audit and fixes', 'Keyword and content strategy', 'Local and AI search optimization', 'Monthly ranking and lead reports'], incTitle: 'Complete SEO, from code to content',
    includes: [['Technical SEO', 'Site speed, crawlability, Core Web Vitals, schema and indexing fixed properly.'], ['Local SEO', 'Google Business Profile, citations and reviews to win the local map pack.'], ['Enterprise SEO audit', 'A deep audit for large and complex websites with a prioritized fix list.'], ['On-page optimization', 'Titles, headings, internal links and content tuned for every target keyword.'], ['Content & AI search (GEO)', 'Content that ranks on Google and gets cited by ChatGPT, Gemini and AI Overviews.'], ['Link building', 'White-hat links from relevant, high-authority websites.']],
    steps: ['Full technical, content and competitor SEO audit.', 'Keyword map and a prioritized 6-month SEO plan.', 'Fix, optimize, publish and build links every month.', 'Track rankings, traffic and leads in live reports.'],
    proof: { ...CASES[0], title: 'Farah grew organic traffic by 664% with our SEO program' },
    cta: 'Ready to rank higher on Google?', faqs: [['When do I get my SEO analysis?', 'Your free SEO analysis report is delivered within 24 hours. Technical fixes start in week 1 and the full 6-month plan is ready in 7 days.'], ['How long does SEO take to show results?', 'Most sites see early movement in 3–4 months and strong growth in 6–12 months, depending on competition and the site’s starting point.'], ['Do you guarantee #1 rankings?', 'No honest agency can. We commit to transparent work, clear reporting and steady growth in traffic and leads.'], ['Do you do local SEO for multiple locations?', 'Yes. We build location pages and optimize a Google Business Profile for each location.'], ['Will you optimize for AI search too?', 'Yes. Every SEO plan now includes optimization for Google AI Overviews, ChatGPT and Gemini.']],
    seoTitle: 'SEO Services – Rank Higher on Google & AI Search', seoDesc: 'Technical, local and on-page SEO plus AI search optimization. Honest monthly reporting. Free SEO analysis report within 24 hours.' },
  { slug: 'ppc', name: 'Pay Per Click', icon: 'dollar', cardText: 'Google and Meta Ads managed to lower your cost per lead.', tags: ['Google Ads', 'Meta Ads', 'Lead generation'],
    eyebrow: 'Google Ads & Meta Ads', h1: 'Paid ads that pay for themselves', sub: 'Certified Google and Meta Ads experts who manage every rupee and dollar like it is their own, tuned daily for more leads at a lower cost.',
    gets: ['Google Search, Display & Shopping ads', 'Facebook & Instagram ads', 'Landing pages built to convert', 'Daily bid and budget optimization'], incTitle: 'Full-service PPC management',
    includes: [['Search engine marketing', 'Google and Bing search ads that catch buyers at the moment they search.'], ['Lead generation campaigns', 'Campaigns built around calls, forms and booked appointments.'], ['Meta Ads', 'Facebook and Instagram campaigns with creative that stops the scroll.'], ['Shopping & Performance Max', 'Product ads that drive sales for eCommerce stores.'], ['Landing pages', 'Fast, focused pages that turn ad clicks into leads.'], ['Conversion tracking', 'Every call, form and sale tracked back to the ad that drove it.']],
    steps: ['Audit your account, tracking and competitors’ ads.', 'Plan campaigns, keywords, audiences and budget.', 'Launch, test ad copy and creative, and optimize daily.', 'Weekly cost-per-lead and ROI reporting.'],
    proof: { ...CASES[1], title: 'Nationwide Construction grew online leads by 800%' },
    cta: 'Ready to get more from your ad spend?', faqs: [['How fast can my ads go live?', 'You get a free ad account audit within 24 hours. New campaigns go live in 5–7 working days, including tracking and landing page checks.'], ['What budget do I need for Google Ads?', 'It depends on your industry and goals. We recommend a starting budget in your free proposal.'], ['How fast will I see results?', 'Paid ads can bring leads within days of launch, and performance improves over the first 4–8 weeks of optimization.'], ['Do I own my ad accounts?', 'Yes. Your ad accounts and data always belong to you.']],
    seoTitle: 'PPC Management – Google Ads & Meta Ads Experts', seoDesc: 'Certified Google Ads and Meta Ads management for more leads at lower cost. Free ad account audit within 24 hours.' },
  { slug: 'ecommerce-marketing', name: 'eCommerce Marketing', icon: 'cart', cardText: 'More traffic, bigger carts and repeat buyers for your store.', tags: ['Shopify SEO', 'Shopping ads', 'CRO'],
    eyebrow: 'eCommerce marketing', h1: 'More traffic, bigger carts, repeat buyers', sub: 'As a Shopify and Wix partner, we design, optimize and market online stores that sell, from product pages to shopping ads.',
    gets: ['eCommerce and Shopify SEO', 'Shopping and Meta catalog ads', 'Store design and speed fixes', 'Conversion rate optimization'], incTitle: 'Grow every part of your store',
    includes: [['eCommerce SEO', 'Rank category and product pages for the searches your buyers make.'], ['Shopify SEO', 'Shopify-specific fixes for speed, structure, duplicate pages and schema.'], ['Shopify web design', 'Custom Shopify themes that look premium and convert.'], ['Shopping ads', 'Google Shopping and Performance Max campaigns with clean product feeds.'], ['Conversion optimization', 'Better product pages, cart and checkout to lift sales.'], ['Email & retention', 'Flows that bring buyers back: abandoned cart, welcome and win-back.']],
    steps: ['Audit your store, feed, ads and analytics.', 'Plan SEO, ads and on-site fixes by revenue impact.', 'Optimize the store and launch campaigns.', 'Track revenue, ROAS and repeat purchase rate.'],
    cta: 'Ready to grow your online store?', faqs: [['How long does it take?', 'Your free store audit is ready within 24 hours. SEO and speed fixes start in week 1, Shopping ads go live in 7–10 days, and a full store redesign takes 5–8 weeks.'], ['Which platforms do you work with?', 'Mainly Shopify and Wix, as well as WooCommerce and custom stores.'], ['Can you redesign my existing store?', 'Yes. We can refresh your current theme or build a new custom design.'], ['Do you manage product feeds?', 'Yes. Clean, optimized feeds are the base of every Shopping campaign we run.']],
    seoTitle: 'eCommerce & Shopify Marketing Agency', seoDesc: 'Shopify SEO, Shopping ads, store design and conversion optimization from a Shopify and Wix partner. Free store audit within 24 hours.' },
  { slug: 'social-media', name: 'Social Media Management', icon: 'chat', cardText: 'Content and paid social that builds community and sales.', tags: ['Content', 'Community', 'Paid social'],
    eyebrow: 'Social media marketing', h1: 'Social media that builds your brand and sales', sub: 'Content, community and paid social handled end to end, so your brand shows up consistently where your customers spend their time.',
    gets: ['Monthly content calendar', 'Posts, reels and creatives', 'Community management', 'Paid social campaigns'], incTitle: 'Your complete social media team',
    includes: [['Social strategy', 'Platform choice, content pillars and goals for your brand.'], ['Content creation', 'Posts, carousels, reels and stories designed in your brand style.'], ['Publishing', 'A consistent posting schedule across every platform.'], ['Community management', 'Replies to comments and messages so no customer is ignored.'], ['Paid social', 'Facebook, Instagram and LinkedIn ads that drive leads and sales.'], ['Reporting', 'Monthly reports on reach, engagement, leads and sales.']],
    steps: ['Review your profiles, audience and competitors.', 'Build content pillars and a monthly calendar.', 'Create, publish and engage every week.', 'Report results and refine what works.'],
    cta: 'Ready to grow on social media?', faqs: [['How long until we go live?', 'You get your free social media audit within 24 hours. Strategy and the first month’s content calendar are ready in 7–10 days, and posting starts right after your approval.'], ['Which platforms do you manage?', 'Facebook, Instagram, LinkedIn, YouTube and Pinterest.'], ['Do you create the content?', 'Yes. Our designers and writers create every post, with your approval before it goes live.'], ['How many posts per month?', 'It depends on your plan and platforms. Most businesses start with 12–20 posts a month; we recommend the right number in your proposal.']],
    seoTitle: 'Social Media Management & Marketing', seoDesc: 'Content, community management and paid social on Facebook, Instagram and LinkedIn. Free social media audit within 24 hours.' },
  { slug: 'web-design', name: 'Web Design & Development', icon: 'monitor', cardText: 'Fast, mobile-first websites built to convert visitors.', tags: ['Custom design', 'eCommerce', 'Landing pages'],
    eyebrow: 'Web design & development', h1: 'Websites that look great and convert', sub: 'Fast, mobile-first, SEO-ready websites designed to turn visitors into leads and customers, on WordPress, Shopify, Wix or custom code.',
    gets: ['Custom design for your brand', 'Mobile-first and lightning fast', 'SEO-ready from day one', 'Easy to update yourself'], incTitle: 'From first sketch to launch',
    includes: [['Custom web design', 'A unique design built around your brand and customers.'], ['eCommerce websites', 'Online stores on Shopify, Wix or WooCommerce.'], ['Landing pages', 'High-converting pages for ads and campaigns.'], ['Speed & Core Web Vitals', 'Pages that load fast and pass Google’s checks.'], ['SEO-ready build', 'Clean code, schema and structure so you can rank from launch.'], ['Care & maintenance', 'Updates, backups and security after launch.']],
    steps: ['Discover your goals, audience and competitors.', 'Plan sitemap, wireframes and design.', 'Build, test and launch on your platform.', 'Track conversions and keep improving.'],
    cta: 'Ready for a website that works harder?', faqs: [['How long does a website take?', 'You get a free audit of your current website within 24 hours. A business website takes 3–5 weeks, an eCommerce store 5–8 weeks, and a landing page 5–7 working days.'], ['Will I be able to edit it myself?', 'Yes. We build on easy-to-use platforms and show you how to update content.'], ['Do you redesign existing websites?', 'Yes. We can redesign your site while protecting your existing SEO rankings.']],
    seoTitle: 'Web Design & Development Company', seoDesc: 'Custom, fast, SEO-ready websites and eCommerce stores that convert. Business websites in 3–5 weeks. Free website audit within 24 hours.' },
  { slug: 'link-building', name: 'Link Building', icon: 'link', cardText: 'White-hat links from real, relevant, high-authority sites.', tags: ['Outreach', 'Digital PR', 'Citations'],
    eyebrow: 'Link building', h1: 'High-authority links that move rankings', sub: 'White-hat link building from real, relevant websites, earned through outreach and content, never from risky link farms.',
    gets: ['Manual outreach to real sites', 'Relevant, high-authority links', 'Full transparency on every link', 'Safe, Google-friendly methods'], incTitle: 'Links that build real authority',
    includes: [['Backlink audit', 'Find toxic links and gaps compared with your competitors.'], ['Blogger outreach', 'Guest posts on relevant sites in your industry.'], ['Digital PR', 'Data-led stories that earn links from news and media sites.'], ['Niche edits', 'Links added to existing, relevant articles.'], ['Local citations', 'Consistent listings in trusted directories.'], ['Link reporting', 'A live list of every link we build for you.']],
    steps: ['Audit your backlink profile and competitors.', 'Plan target sites, anchors and content.', 'Outreach and secure links every month.', 'Report every link and its ranking impact.'],
    cta: 'Ready to build real authority?', faqs: [['How long until I see results?', 'Your free backlink audit is ready within 24 hours. The first links go live within 2–3 weeks, and ranking impact usually shows in 2–4 months.'], ['Are your links safe?', 'Yes. We only use white-hat outreach on real websites with real traffic.'], ['Will I see every link?', 'Yes. You get a live report with the URL of every link we build.'], ['How many links per month?', 'It depends on your competition and goals. We recommend a monthly number in your proposal after the backlink audit.']],
    seoTitle: 'White-Hat Link Building Services', seoDesc: 'Manual outreach, digital PR and citations from real, relevant websites. Full transparency on every link. Free backlink audit within 24 hours.' },
  { slug: 'content-marketing', name: 'Content Marketing', icon: 'pen', cardText: 'Content that ranks on Google and gets cited by AI.', tags: ['Blogs', 'Website copy', 'GEO'],
    eyebrow: 'Content marketing', h1: 'Content that ranks, informs and converts', sub: 'Blogs, service pages and copy written by expert writers to rank on Google, get cited by AI and turn readers into customers.',
    gets: ['Keyword-driven content plan', 'Expert blog articles', 'Website and landing page copy', 'AI search-ready content'], incTitle: 'Words that work for your business',
    includes: [['Content strategy', 'Topics mapped to keywords and to each stage of the buyer journey.'], ['Blog writing', 'In-depth, original articles that build trust and traffic.'], ['Website copy', 'Clear, persuasive copy for home, service and about pages.'], ['Landing page copy', 'Conversion-focused copy for ads and campaigns.'], ['Content refresh', 'Update old posts so they rank again.'], ['AI search optimization', 'Structured content that AI assistants can quote.']],
    steps: ['Audit existing content and keyword gaps.', 'Plan topics and a monthly calendar.', 'Write, edit, optimize and publish.', 'Track rankings, traffic and leads per article.'],
    cta: 'Ready for content that brings customers?', faqs: [['How long does it take?', 'You get a free content audit within 24 hours. Your content plan is ready in 7 days, and each article is delivered within 5–7 working days.'], ['Who writes the content?', 'Experienced writers on our team, reviewed by our SEO specialists.'], ['Do you use AI to write?', 'We use AI tools for research, but every article is written and edited by people.'], ['Can I review before publishing?', 'Yes. Nothing goes live without your approval.']],
    seoTitle: 'Content Marketing & SEO Writing Services', seoDesc: 'Keyword-driven blogs, website copy and AI search-ready content written by experts. Free content audit within 24 hours.' },
];

function servicePage(s: Svc, i: number) {
  return {
    slug: `services/${s.slug}`, kind: 'service', title: s.name, sort: i,
    card: { title: s.name, text: s.cardText, tags: s.tags, icon: s.icon },
    seo: { title: s.seoTitle, description: s.seoDesc },
    sections: [
      S('hero', { bg: 'light', breadcrumb: true, eyebrow: s.eyebrow, heading: s.h1, text: s.sub, primaryText: 'Get My Free Proposal →', primaryLink: '/contact', secondaryText: 'Free SEO check', secondaryLink: '/seo-analyzer', cardTitle: 'What you get', bullets: s.gets.map((t) => ({ text: t })), badges: [], cardStats: [] }),
      S('cards', { bg: 'white', eyebrow: "What's included", heading: s.incTitle, numbered: true, columns: '3', items: s.includes.map(([title, text]) => ({ title, text })) }),
      S('steps', { bg: 'dark', eyebrow: 'How it works', heading: 'Diagnose. Prescribe. Treat. Monitor.', items: ['Diagnose', 'Prescribe', 'Treat', 'Monitor'].map((t, k) => ({ title: t, text: s.steps[k] })) }),
      s.proof
        ? S('cases', { bg: 'light', eyebrow: 'Case study', heading: s.proof.title, items: [{ name: s.proof.name, tag: s.proof.tag, s1: s.proof.s1, l1: s.proof.l1, s2: s.proof.s2, l2: s.proof.l2, link: '/portfolio' }] })
        : S('stats', { bg: 'light', items: [{ value: '150+', label: 'Five-star Google reviews' }, { value: '100+', label: 'Reviews on Clutch & UpCity' }, { value: '24/7', label: 'Support and a dedicated manager' }] }),
      S('faq', { bg: 'white', heading: 'Frequently asked questions', items: s.faqs.map(([q, a]) => ({ q, a })) }),
      S('cta', { style: 'blue', heading: s.cta, text: 'Get a free, no-obligation proposal from a certified strategist. No hidden costs, ever.', buttonText: 'Get My Free Proposal →', buttonLink: '/contact' }),
    ],
  };
}

export function seedPages() {
  const home = {
    slug: '', kind: 'page', title: 'Home', sort: 0, card: {},
    seo: { title: 'Dr. Digital Ads – Digital Marketing Agency in USA & India', description: 'Performance marketing agency for SEO, Google & Meta Ads, eCommerce, social media and web design. 250+ five-star reviews. Free proposal and analysis in 24 hours.' },
    sections: [
      S('hero', { bg: 'light', visual: 'growth', eyebrow: 'Performance marketing agency · USA & India', heading: 'The right prescription for your', highlight: 'online growth.', text: "A digital marketing agency driven by creativity, data and strong partnership. We diagnose what's holding your brand back, then build SEO, paid ads and web experiences that turn clicks into customers.", primaryText: 'Get My Free Proposal →', primaryLink: '/contact', secondaryText: 'Call +1 302-520-2346', secondaryLink: 'tel:+13025202346', badges: REVIEW_BADGES, cardTitle: 'Organic traffic · Farah case study', cardValue: '+664%', cardStats: [{ value: '+360%', label: 'Leads' }, { value: '+640%', label: 'Conversions' }, { value: '+800%', label: 'Online leads' }], bullets: [] }),
      S('logos', { title: 'Trusted by growing brands worldwide', items: ['ClearPipe', 'Gempundit', 'Tundra', 'Safety Xpress', 'Supervee', 'All American', 'EV Car', 'Kalki', 'AWI'].map((name) => ({ name })) }),
      S('badges', { items: [{ title: 'Shopify Partner', subtitle: 'Store design, SEO & growth' }, { title: 'Wix Partner', subtitle: 'Websites built to convert' }, { title: 'Google Ads Certified', subtitle: 'Search, Display & Shopping' }, { title: 'Meta Certified', subtitle: 'Facebook & Instagram Ads' }] }),
      S('featureSplit', { bg: 'light', eyebrow: 'New · AI search optimization (GEO)', heading: 'Be the answer when customers ask AI.', text: "Buyers now ask ChatGPT, Gemini and Google's AI before they ever click a link. We optimize your content, reviews and brand signals so AI tools mention and recommend your business.", buttonText: 'Get my free SEO check', buttonLink: '/seo-analyzer', icon: 'sparkle', items: [{ title: 'Google AI Overviews', text: 'Get your brand cited in the AI summaries at the top of Google.' }, { title: 'Google AI Mode', text: "Show up in Google's conversational search with trusted, structured content." }, { title: 'ChatGPT', text: 'Help ChatGPT find, understand and recommend your business.' }, { title: 'Gemini & Perplexity', text: 'Earn mentions across the AI assistants your buyers use.' }] }),
      S('servicesGrid', { bg: 'white', style: 'compact', eyebrow: 'What we do', heading: 'Full-funnel digital marketing, under one roof', text: 'From the first search to the final checkout, every channel works together, backed by data and handled by one dedicated account manager.' }),
      S('steps', { bg: 'dark', eyebrow: 'Our growth method', heading: 'Diagnose. Prescribe. Treat. Monitor.', text: "Like a good doctor, we never guess. Every engagement follows a clear, transparent process, so you always know what we're doing and why.", items: STEPS }),
      S('cases', { bg: 'light', eyebrow: 'Client results', heading: 'Real numbers from real campaigns', text: 'Thousands of successful campaigns for hundreds of businesses worldwide. Here are two of them.', items: CASES.map((c) => ({ ...c, link: '/portfolio' })) }),
      S('stats', { bg: 'blue', items: [{ value: '250+', label: 'Five-star reviews on Google, Clutch & UpCity' }, { value: '+800%', label: 'Growth in online leads for a construction client' }, { value: '24/7', label: 'Support with a dedicated account manager' }, { value: '2', label: 'Offices: Delaware, USA and Noida, India' }] }),
      S('gallery', { bg: 'white', eyebrow: 'Portfolio', heading: "Recent projects we're proud of", buttonText: 'View full portfolio →', buttonLink: '/portfolio', items: [['Gempundit', 'eCommerce SEO · Google Ads'], ['ClearPipe', 'Local SEO · Lead generation'], ['Tundra', 'Shopify web design'], ['Safety Xpress', 'PPC · Meta Ads'], ['Supervee', 'Social media management'], ['Kalki', 'Custom web design · SEO']].map(([title, tag]) => ({ title, tag })) }),
      S('cards', { bg: 'white', eyebrow: 'Why Dr. Digital Ads', heading: 'A partner that treats your growth like its own', text: 'Integrity, dedication and collaboration sit at the core of everything we do. A subsidiary of Gstar Infotech, we combine a US presence with a skilled delivery team in India, so you get senior strategy and round-the-clock execution.', columns: '2', numbered: false, items: [{ icon: 'shield', title: 'Certified Google & Meta experts', text: 'Thousands of campaigns managed by a team that knows the platforms inside out.' }, { icon: 'clock', title: '24/7 support', text: 'A dedicated account manager plus round-the-clock help across US and India time zones.' }, { icon: 'eye', title: 'Transparent and ethical', text: 'Honest reporting, clear pricing and absolutely no hidden costs.' }, { icon: 'trend', title: 'Built for long-term growth', text: 'Industry-specific strategies designed for results that last, not quick spikes.' }] }),
      S('split', { bg: 'light', eyebrow: 'Local SEO', heading: 'Own the map in your city', text: 'When nearby customers search "near me", your business should be the first one they call. We get you into Google\'s local 3-pack and keep you there.', bullets: ['Google Business Profile setup and optimization', 'Local citations and map listings', 'Review generation and reputation management', 'Location pages for every city you serve', 'Monthly local ranking reports'].map((text) => ({ text })), buttonText: 'Get found locally', buttonLink: '/services/seo', imageSide: 'right' }),
      S('testimonials', { bg: 'light', eyebrow: 'Testimonials', heading: 'What our clients say', linkText: 'See all reviews →', link: '/portfolio', items: QUOTES }),
      S('faq', { bg: 'white', heading: 'Frequently asked questions', items: HOME_FAQ.map((x) => ({ ...x })) }),
      S('cta', { style: 'dark', heading: 'Ready to grow your business?', text: 'Get a free, no-obligation proposal with a custom growth plan for your brand. No hidden costs, ever.', buttonText: 'Get My Free Proposal →', buttonLink: '/contact' }),
    ],
  };
  const services = {
    slug: 'services', kind: 'page', title: 'Services', sort: 1, card: {},
    seo: { title: 'Digital Marketing Services', description: 'SEO, PPC, eCommerce, social media, web design, link building and content marketing, planned together by one team.' },
    sections: [
      S('hero', { bg: 'light', eyebrow: 'Our services', heading: 'Every channel you need to grow, under one roof', text: 'SEO, paid ads, social, eCommerce, content and websites, planned together by one team and managed by one dedicated account manager.', primaryText: 'Get My Free Proposal →', primaryLink: '/contact', secondaryText: 'Check my website free', secondaryLink: '/seo-analyzer', badges: [], cardStats: [], bullets: [] }),
      S('servicesGrid', { bg: 'white', style: 'large' }),
      S('cta', { style: 'dark', heading: 'Not sure where to start? Get a free SEO check', text: 'See your SEO, speed, mobile and AI search scores in about a minute, with a list of what to fix first.', buttonText: 'Analyze my website →', buttonLink: '/seo-analyzer' }),
    ],
  };
  const about = {
    slug: 'about', kind: 'page', title: 'About us', sort: 2, card: {},
    seo: { title: 'About Dr. Digital Ads', description: 'A digital marketing agency with offices in Delaware, USA and Noida, India. Certified specialists, 24/7 support and transparent reporting.' },
    sections: [
      S('split', { bg: 'light', eyebrow: 'About Dr. Digital Ads', heading: 'We treat your growth like our own', text: 'Dr. Digital Ads is a digital marketing agency driven by creativity, data and strong partnership. We help businesses in the USA, India and worldwide get found, get chosen and grow.', buttonText: 'Work with us →', buttonLink: '/contact', imageSide: 'right', bullets: [] }),
      S('stats', { bg: 'blue', items: [{ value: '250+', label: 'Five-star client reviews' }, { value: '1000s', label: 'Of successful campaigns' }, { value: '24/7', label: 'Support across time zones' }, { value: '2', label: 'Offices: USA and India' }] }),
      S('richText', { bg: 'white', width: 'wide', heading: 'One team. Every channel. Your goals first.', body: 'Dr. Digital Ads is the digital marketing arm of Gstar Infotech. We bring certified Google and Meta Ads specialists, SEO experts, designers, developers and writers together in one team, so your website, search and ads all push in the same direction.\n\nWith a presence in Wilmington, Delaware and a delivery team in Noida, India, we offer senior strategy and round-the-clock execution, with a dedicated account manager for every client.\n\nOur success comes from our culture. Integrity, dedication and collaboration sit at the core of everything we do, and our mission is simple: drive client success and grow our team along the way.' }),
      S('cards', { bg: 'light', heading: 'What we stand for', columns: '4', numbered: false, items: [{ icon: 'shield', title: 'Integrity', text: 'Honest advice, ethical methods and no hidden costs, ever.' }, { icon: 'trend', title: 'Dedication', text: 'We focus on long-term growth, not quick spikes.' }, { icon: 'users', title: 'Collaboration', text: 'We work as an extension of your team, not a vendor.' }, { icon: 'eye', title: 'Transparency', text: 'Live reports so you always see what we do and what it delivers.' }] }),
      S('offices', { bg: 'white', heading: 'Our offices', showMaps: false }),
      S('cta', { style: 'dark', heading: "Let's grow your business together", text: '', buttonText: 'Get My Free Proposal →', buttonLink: '/contact' }),
    ],
  };
  const portfolio = {
    slug: 'portfolio', kind: 'page', title: 'Portfolio & testimonials', sort: 3, card: {},
    seo: { title: 'Portfolio & Client Results', description: 'Real campaigns, real numbers and real reviews: +664% organic traffic, +800% online leads and 250+ five-star reviews.' },
    sections: [
      S('hero', { bg: 'light', eyebrow: 'Portfolio & testimonials', heading: 'Results our clients talk about', text: "Real campaigns, real numbers and real reviews from businesses we've helped grow.", badges: [], cardStats: [], bullets: [] }),
      S('cases', { bg: 'white', heading: 'Featured case studies', items: CASES }),
      S('gallery', { bg: 'white', heading: 'More projects', items: [['Gempundit', 'eCommerce SEO · Google Ads'], ['ClearPipe', 'Local SEO · Lead generation'], ['Tundra', 'Shopify web design'], ['Safety Xpress', 'PPC · Meta Ads'], ['Supervee', 'Social media management'], ['Kalki', 'Custom web design · SEO'], ['All American', 'Google Ads · Landing pages'], ['EV Car', 'SEO · Content marketing'], ['Fiestgloves', 'eCommerce marketing']].map(([title, tag]) => ({ title, tag })) }),
      S('testimonials', { bg: 'light', heading: 'What our clients say', items: QUOTES }),
      S('cta', { style: 'blue', heading: 'Want results like these?', text: 'Get a free proposal and analysis report within 24 hours.', buttonText: 'Get My Free Proposal →', buttonLink: '/contact' }),
    ],
  };
  const contact = {
    slug: 'contact', kind: 'page', title: 'Contact', sort: 4, card: {},
    seo: { title: 'Contact Us – Free Proposal', description: 'Tell us about your business and get a free, no-obligation proposal and analysis report within 24 hours. USA +1 302-520-2346 · India +91 92123 89139.' },
    sections: [
      S('contact', { eyebrow: 'Contact us', heading: "Let's talk about your growth", text: 'Tell us about your business and goals. A certified strategist will reply within one business day with a free, no-obligation proposal.', formTitle: 'Request your free proposal', buttonText: 'Send My Free Proposal', note: 'Free analysis report within 24 hours. Your details are never shared.', services: ['SEO', 'Google / Meta Ads', 'eCommerce', 'Social media', 'Website', 'Content'].map((name) => ({ name })) }),
      S('offices', { bg: 'white', heading: 'Visit our offices', showMaps: true }),
    ],
  };
  const blog = {
    slug: 'blog', kind: 'page', title: 'Blog', sort: 5, card: {},
    seo: { title: 'Digital Marketing Blog', description: 'Practical guides on SEO, Google Ads, AI search, eCommerce and web design from the Dr. Digital Ads team.' },
    sections: [
      S('hero', { bg: 'light', eyebrow: 'Blog & insights', heading: 'Marketing advice you can actually use', text: 'Practical guides on SEO, ads, AI search, eCommerce and web design from our team.', badges: [], cardStats: [], bullets: [] }),
      S('blogList', { bg: 'white', limit: '12', heading: '' }),
      S('cta', { style: 'blue', heading: 'Is your website ready for AI search?', text: 'Run our free SEO Analyzer and get your report in about a minute.', buttonText: 'Check my website free →', buttonLink: '/seo-analyzer' }),
    ],
  };
  const privacy = {
    slug: 'privacy-policy', kind: 'page', title: 'Privacy Policy', sort: 20, card: {},
    seo: { title: 'Privacy Policy', description: 'How Dr. Digital Ads collects and uses personal information.' },
    sections: [S('richText', { bg: 'white', width: 'narrow', heading: 'Privacy Policy', body: '[Paste your privacy policy here from the admin panel: Website → Pages → Privacy Policy.]' })],
  };
  return [home, services, ...SERVICES.map(servicePage), about, portfolio, contact, blog, privacy];
}
